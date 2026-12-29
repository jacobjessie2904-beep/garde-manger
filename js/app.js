import * as st from './store.js';
import * as L from './logic.js';
import {SC,ui} from './screens.js';
import {icon,TabBar,esc,Button} from './ui.js';
import {ING} from './data.js';

const app=document.getElementById('app');
let route='home',params=[],hist=[];

function parse(){const h=location.hash.replace(/^#\/?/,'');const [r,...p]=h.split('/');return [r||'home',p.map(decodeURIComponent)];}
export function go(to){
  if(to==='back'){if(hist.length){hist.pop();history.back();}else location.hash='#/home';return;}
  const [r]=to.split('/');if(!st.me()&&!['welcome','household','stockstart'].includes(r)){to='welcome';}
  if(route==='cook'&&!to.startsWith('cook'))stopTimer();
  if(['stock','recipes','discover','favs','courses','home'].includes(r)&&r!==route)ui.q='';
  hist.push(location.hash);location.hash='#/'+to;
}
window.addEventListener('hashchange',()=>{const prev=route;[route,params]=parse();if(route!==prev)ui.q='';render(true);});

function render(top){
  if(!st.me()&&!['welcome','household','stockstart'].includes(route)){route='welcome';params=[];}
  if(['courses','list','home'].includes(route))try{L.syncList();}catch(e){console.error(e);}
  const fn=SC[route]||SC.home;let out;
  try{out=fn(params);}catch(e){console.error(e);out={html:`<div class="empty"><p>Oups, un écran a planté.</p><p class="caption">${esc(e.message)}</p>${Button('Accueil',{'data-go':'home'})}</div>`};}
  const y=window.scrollY;const focusId=document.activeElement?.id;const focusInput=document.activeElement?.dataset?.input;
  app.innerHTML=`<main class="view ${out.full?'full':''}" id="main">${out.html}</main>${out.active?TabBar(out.active):''}${out.fab?`<button class="fab" data-act="fab" aria-label="Ajouter au stock (photo, scan, à la main)" aria-haspopup="menu">${icon('plus',30)}</button>`:''}`;
  if(top)window.scrollTo(0,0);else window.scrollTo(0,y);
  if(focusInput){const el=app.querySelector(`[data-input="${focusInput}"]`);if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}}
  else if(focusId){app.querySelector('#'+CSS.escape(focusId))?.focus();}
  document.title='Garde-manger';
  if(out.onMount==='scan')startScan();else stopScan();
  if(out.onMount==='shared')loadShared();
  if(route==='discover')bindSwipe();
  bindDrop();
}
st.onChange(()=>render(false));
try{L.purgeEmpty();}catch(e){}

async function copy(t){try{await navigator.clipboard.writeText(t);}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();}}
/* ---------- toasts & feuilles ---------- */
export function toast(t){const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600);}
function sheet(html){const d=document.createElement('div');d.className='scrim';d.dataset.close='1';d.innerHTML=`<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;document.body.appendChild(d);d.querySelector('button,input')?.focus();}
const closeLayers=()=>document.querySelectorAll('.scrim,.dial').forEach(n=>n.remove());
function dial(){const d=document.createElement('div');d.className='dial';d.dataset.close='1';
 d.innerHTML=`<div class="m" role="menu">
  <button role="menuitem" data-go="scan"><span>Scanner un code-barres</span><i>${icon('barcode',24)}</i></button>
  <button role="menuitem" data-go="import/ticket"><span>Photo du ticket de caisse</span><i>${icon('receipt',24)}</i></button>
  <button role="menuitem" data-go="import/invoice"><span>Facture La Fourche</span><i>${icon('doc',24)}</i></button>
  <button role="menuitem" data-go="manual"><span>Ajouter à la main</span><i>${icon('pencil',24)}</i></button></div>
  <button class="fab" data-close="1" aria-label="Fermer le menu" style="transform:rotate(45deg)">${icon('plus',30)}</button>`;
 document.body.appendChild(d);d.querySelector('[role=menuitem]').focus();}

/* ---------- événements ---------- */
document.addEventListener('click',e=>{
  const layer=e.target.closest('[data-close]');if(layer&&(e.target===layer||e.target.closest('button[data-close]'))){closeLayers();return;}
  const t=e.target.closest('[data-go],[data-act],[data-stp],[data-rx],[data-v]');if(!t)return;
  const d=t.dataset;
  if(d.go){closeLayers();if(d.go.startsWith('recipe/')||d.go==='scan'||d.go==='manual')ui.form={},ui.portions=null;go(d.go);return;}
  if(d.stp){stepper(d.stp,Number(d.d));return;}
  if(d.rx){react(d.id,d.rx);return;}
  if(d.act&&ACT[d.act]){ACT[d.act](d,t,e);}
});
// Recherche : on ne redessine que les résultats, pas le champ (sinon le clavier Android perd des lettres).
let qT=null;
function refreshResults(){const box=app.querySelector('#results');if(!box)return render(false);
  try{const t=document.createElement('template');t.innerHTML=(SC[route]||SC.home)(params).html;const nb=t.content.querySelector('#results');if(nb)box.replaceWith(nb);else render(false);}catch(e){console.error(e);}}
document.addEventListener('input',e=>{if(e.target.id==='mname')ui.form.name=e.target.value;if(e.target.id==='mexp')ui.form.exp=e.target.value;const k=e.target.dataset.input;
  if(k==='q'){ui.q=e.target.value;clearTimeout(qT);qT=setTimeout(refreshResults,150);}
  else if(k){ui[k]=e.target.value;render(false);}
  const imp=e.target.dataset.imp;if(imp!==undefined){ui.imported[imp].name=e.target.value;ui.imported[imp].key=L.guessKey(e.target.value);}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(e.target.id==='mexp')ui.form.exp=e.target.value;
  if(d.act==='pkey'){const p=st.get('products',d.id);st.put('products',{...p,key:e.target.value||null});toast('Lien mis à jour');}
  if(d.act==='pexp'){const p=st.get('products',d.id);st.put('products',{...p,exp:e.target.value||null});}
  if(d.file==='impimg'){addImportImages(e.target.files);return;}
  if(d.file==='rphoto'){setRecipePhoto(d.id,e.target.files[0]);return;}
  if(d.file)handleFile(e.target.files[0],d.file);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLayers();});

/* long press sur le FAB = menu ; clic simple = menu aussi */
const ACT={
  setme:d=>{st.setMe(d.v);go(st.syncEnabled()&&!st.household().id?'household':L.products().length?'home':'stockstart');},
  switchme:()=>sheet(`<h2>Qui utilise ce téléphone ?</h2>${L.MEMBERS.map(m=>Button(m,{style:m===st.me()?'':'secondary','data-act':'setme2','data-v':m})).join('')}`),
  setme2:d=>{closeLayers();st.setMe(d.v);toast('Bonjour '+d.v);},
  createhh:async()=>{try{const h=await st.createHousehold('Jessie & Flo');go('hhcode');}catch(e){toast('Erreur : '+e.message);}},
  joinhh:async()=>{const c=document.getElementById('hhcode').value;if(!c)return toast('Entrez le code');try{await st.joinHousehold(c);sessionStorage.removeItem('gm-join');toast('Bienvenue dans le foyer !');go('home');}catch(e){toast('Code introuvable');}},
  sharecode:async()=>{const {code}=st.household();const url=location.origin+location.pathname+'#/household/'+code;
    const text=`Rejoins notre foyer sur Garde-manger : ouvre ${url} puis choisis ${L.other()}. Code : ${code}`;
    if(navigator.share){try{await navigator.share({title:'Garde-manger',text});}catch(e){}}else{await copy(text);toast('Message copié, colle-le à '+L.other());}},
  copycode:async()=>{await copy(st.household().code);toast('Code copié');},
  initpick:d=>{const i=ui.init.indexOf(d.v);i<0?ui.init.push(d.v):ui.init.splice(i,1);render(false);},
  initdone:()=>{for(const k of ui.init)L.addToStock({key:k,qty:{g:500,boîte:2,pc:2}[L.ingUnit(k)]??1});st.put('settings',{id:'onboarded',v:true});if(ui.init.length)toast(ui.init.length+' produits ajoutés');ui.init=[];go('home');},
  invent:async d=>{if(ui.inventing)return;ui.inventing=true;render(false);
    try{const g=await st.suggestRecipe(L.briefForAI(d.v));const r=L.fromAI(g);st.put('recipes',r,{silent:true});ui.inventing=false;ui.portions=null;go('recipe/'+r.id);}
    catch(e){ui.inventing=false;render(false);toast(/GEMINI|non configur|404|not found|Failed to send/i.test(e.message)?'L’IA n’est pas encore branchée (clé Gemini à ajouter dans Supabase).':'Échec : '+e.message);}},
  keepgen:d=>{const r=st.get('recipes',d.id);st.put('recipes',{...r,draft:false});L.setReaction(d.id,'like');toast('Ajoutée à Nos recettes');},
  updateapp:async()=>{toast('Mise à jour…');try{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!=='gm-share').map(k=>caches.delete(k)));
    const reg=await navigator.serviceWorker?.getRegistration();await reg?.update();}catch(e){}location.reload();},
  newshare:()=>{ui.shared={url:'',text:'',images:[]};ui.importMsg=null;ui.sharedLoaded=true;go('shared');},
  runimport:()=>{const t=document.getElementById('imptext')?.value.trim()||'';ui.shared=ui.shared||{images:[]};ui.shared.pasted=t;
    const m=t.match(/https?:\/\/\S+/);if(m&&!ui.shared.url)ui.shared.url=m[0];runImport(t.replace(/https?:\/\/\S+/g,'').trim());},
  nextidea:()=>{ui.tonightIdx=(ui.tonightIdx||0)+1;render(true);},
  love:d=>react(d.id,L.reactionOf(d.id)==='love'?null:'love'),
  missing:d=>{const r=L.recipe(d.id);const a=L.availability(r,ui.portions??L.portionsFor());
    for(const m of a.missing)st.put('list',{cycle:L.cycleId(),key:m.key,name:m.name,qty:m.qty,unit:m.unit,aisle:m.aisle,shop:'mag',for:[r.title],done:false},{silent:true});
    st.put('settings',{id:'touch',v:Date.now()});toast(`${a.missing.length} article(s) ajouté(s) à la liste Magasin`);},
  startcook:d=>{ui.cook={step:0,left:L.recipe(d.id).steps[0].timer||0,run:false};wake(true);go('cook/'+d.id);},
  stepd:d=>{const r=L.recipe(params[0]);ui.cook.step=Math.max(0,Math.min(r.steps.length-1,ui.cook.step+Number(d.v)));stopTimer();ui.cook.left=r.steps[ui.cook.step].timer||0;render(true);},
  tm:d=>{if(d.v==='start'){startTimer();}else if(d.v==='pause'){stopTimer();render(false);}else{ui.cook.left+=60;render(false);}},
  allings:d=>{const r=L.recipe(d.id);sheet(`<h2>Ingrédients</h2>${L.scaled(r,ui.portions??L.portionsFor()).map(i=>`<div class="between"><span>${esc(i.name)}</span><span class="sec">${esc(L.fmtQty(i.qty,i.unit))}</span></div>`).join('')}${Button('Fermer',{'data-close':'1'})}`);},
  quitcook:()=>sheet(`<h2>Quitter la recette ?</h2><p class="sec">Le stock ne sera pas modifié.</p>${Button('Continuer la recette',{'data-close':'1'})}${Button('Quitter',{style:'secondary','data-act':'quitok'})}`),
  quitok:()=>{closeLayers();stopTimer();wake(false);go('recipe/'+params[0]);},
  finishcook:d=>{const r=L.recipe(d.id);const p=ui.portions??L.portionsFor();stopTimer();wake(false);ui.consumed=L.consume(r,p);ui.restes=0;
    st.put('cooked',{recipe:r.id,portions:p,at:Date.now()});go('done/'+r.id);},
  closedone:d=>{if(ui.restes>0){const r=L.recipe(d.id);const exp=new Date(Date.now()+3*864e5).toISOString().slice(0,10);st.put('products',{name:r.title,qty:ui.restes,unit:'portion',place:'restes',exp},{silent:true});}
    st.put('settings',{id:'pendingReview',v:{recipe:d.id,at:Date.now()}});go('home');toast('Bon appétit !');},
  closereview:d=>{const pd=st.setting('pendingReview',null);if(!pd||pd.recipe===d.id)st.setSetting('pendingReview',null);toast('Merci ! Les propositions s’ajustent.');go('home');},
  eatleft:d=>{const p=st.get('products',d.id);st.put('products',{...p,qty:Math.max(0,(p.qty||1)-1)});toast('Bon appétit ! 1 portion retirée');},
  gotab:d=>go(d.v),rf:d=>{ui.tab.rf=d.v;render(false);},place:d=>{ui.tab.place=d.v;render(false);},shop:d=>{ui.tab.shop=d.v;render(false);},
  fab:()=>dial(),
  delprod:d=>sheet(`<h2>Supprimer ce produit ?</h2>${Button('Supprimer',{'data-act':'delok','data-id':d.id})}${Button('Annuler',{style:'secondary','data-close':'1'})}`),
  delok:d=>{closeLayers();st.del('products',d.id);go('stock');},
  punit:d=>{const p=st.get('products',d.id);st.put('products',{...p,unit:d.v});},
  pplace:d=>{const p=st.get('products',d.id);st.put('products',{...p,place:d.v});},
  plow:d=>{const p=st.get('products',d.id);st.put('products',{...p,low:!p.low});},
  chk:d=>{ui.check[d.id]=d.v;render(false);},
  checkdone:()=>{for(const [id,v] of Object.entries(ui.check||{})){const p=st.get('products',id);if(!p)continue;st.put('products',{...p,low:v==='low',qty:v==='out'?0:p.qty},{silent:true});}
    ui.check={};st.setSetting('lastCheck',Date.now());toast('Point stock fait, merci !');go('stock');},
  mf:d=>{ui.form[d.k]=d.v;if(d.k==='unit'){const g=['g','ml'].includes(d.v);if(g&&(ui.form.qty??1)<50)ui.form.qty=250;if(!g&&(ui.form.qty??1)>=50)ui.form.qty=1;}render(false);},
  manualadd:()=>{const name=document.getElementById('mname').value.trim();if(!name)return toast('Indiquez le produit');const f=ui.form;
    L.addToStock({name,key:L.guessKey(name),qty:f.qty??1,unit:f.unit||'pc',place:f.place||'frigo',exp:document.getElementById('mexp').value||null,source:'main'});
    st.put('settings',{id:'touch',v:Date.now()});ui.form={};toast(name+' ajouté');go('stock');},
  eanok:()=>lookup(document.getElementById('ean').value.replace(/\D/g,'')),
  scanadd:d=>{const p=ui.scanned;L.addToStock({...p,qty:ui.form.qty??1,place:ui.form.place||p.place,source:'scan'});st.put('settings',{id:'touch',v:Date.now()});toast(p.name+' ajouté');ui.form={};ui.scanned=null;go(d.v==='again'?'scan':'stock');},
  impkeep:d=>{const x=ui.imported[d.i];x.keep=x.keep===false;render(false);},
  impadd:()=>{const ks=ui.imported.filter(x=>x.keep!==false);for(const x of ks)L.addToStock({...x,source:'import'});st.put('settings',{id:'touch',v:Date.now()});ui.imported=[];toast(ks.length+' produits ajoutés au stock');go('stock');},
  saverecipe:()=>{const t=id=>document.getElementById(id).value.trim();const title=t('rt');if(!title)return toast('Donnez un nom');
    const ing=t('ring').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^([\d.,]+)\s*([a-zA-Zéû.]+)?\s+(.*)$/);const q=m?parseFloat(m[1].replace(',','.')):1;const name=m?m[3]:l;const key=L.guessKey(name)||('x_'+L.norm(name).replace(/\W+/g,'_'));return [key,q,m?.[2]||(ING[key]?.[2])||'pc',ING[key]?undefined:name];});
    const steps=t('rsteps').split('\n').map(l=>l.trim()).filter(Boolean).map(s=>{const mm=s.match(/(\d+)\s*min/);return {t:s,timer:mm?Number(mm[1])*60:0}});
    const r=st.put('recipes',{title,time:Number(t('rtime'))||30,serves:3,ing,steps:steps.length?steps:[{t:'Suivre la recette d’origine.'}],source:t('rsrc')||null,photo:null});
    toast('Recette ajoutée');go('recipe/'+r.id);},
  pickr:d=>{const me=st.me();const s=new Set(L.picksOf(me));s.has(d.id)?s.delete(d.id):s.add(d.id);L.setPicks(me,[...s]);},
  pickdone:()=>{L.buildList();st.put('settings',{id:'touch',v:Date.now()});toast('Liste mise à jour');go('courses');},
  buildlist:()=>{L.buildList();st.put('settings',{id:'touch',v:Date.now()});go('list');},
  additem:()=>sheet(`<h2>Ajouter un article</h2><label class="field"><span>Article</span><input class="input" id="newitem" list="inglist2" autocomplete="off"></label><datalist id="inglist2">${Object.values(ING).map(([n])=>`<option value="${esc(n)}">`).join('')}</datalist>${Button('Ajouter',{'data-act':'additemok'})}`),
  additemok:()=>{const name=document.getElementById('newitem').value.trim();if(!name)return;const key=L.guessKey(name);const aisle=key?L.ingAisle(key):'epicerie';
    closeLayers();st.put('list',{cycle:L.cycleId(),key,name,qty:1,unit:key?L.ingUnit(key):'pc',aisle,shop:ui.tab.shop||'lf',done:false});},
  tick:d=>{const x=st.get('list',d.id);st.put('list',{...x,done:!x.done});},
  ordered:()=>{st.setSetting('orderStatus:'+L.cycleId(),'ordered');toast('Commande notée : on vous rappellera à l’arrivée');go('courses');},
  bought:()=>{const its=L.listItems('mag').filter(x=>x.done);for(const x of its){L.addToStock({key:x.key,name:x.name,qty:x.qty,unit:x.unit,source:'achat'});st.del('list',x.id);}
    st.put('settings',{id:'touch',v:Date.now()});toast(its.length?its.length+' produits ajoutés au stock':'Cochez d’abord ce que vous avez acheté');if(its.length)go('stock');},
  arrtick:d=>{ui.arr[d.id]=ui.arr[d.id]===false;render(false);},
  arrdone:()=>{const its=L.listItems('lf').filter(x=>x.done);let n=0;for(const x of its){if(ui.arr[x.id]===false){st.put('list',{...x,done:false},{silent:true});continue;}L.addToStock({key:x.key,name:x.name,qty:x.qty,unit:x.unit,source:'La Fourche'});st.del('list',x.id);n++;}
    st.setSetting('orderStatus:'+L.cycleId(),'arrived');ui.arr={};toast(n+' produits ajoutés au stock');go('stock');},
  newcycle:()=>sheet(`<h2>Nouveau cycle de courses ?</h2><p class="sec">Les choix de recettes repartent de zéro. Les articles non achetés restent sur la liste.</p>${Button('Commencer',{'data-act':'newcycleok'})}${Button('Annuler',{style:'secondary','data-close':'1'})}`),
  newcycleok:()=>{const old=L.cycleId();const n='c'+Date.now().toString(36);for(const x of L.listItems().filter(x=>!x.done))st.put('list',{...x,id:undefined,cycle:n,auto:false},{silent:true});st.setSetting('cycle',n);closeLayers();toast('Nouveau cycle lancé');},
  hidesamples:()=>{const on=st.setting('hiddenSamples',[]).length>0;st.setSetting('hiddenSamples',on?[]:L.recipes().filter(r=>r.sample).map(r=>r.id));},
  export:()=>{const b=new Blob([st.exportJSON()],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='garde-manger-sauvegarde.json';a.click();},
  reset:()=>sheet(`<h2>Tout effacer sur ce téléphone ?</h2><p class="sec">${st.syncEnabled()?'Les données partagées restent dans le foyer.':'Le stock, les avis et les listes seront perdus.'}</p>${Button('Effacer',{'data-act':'resetok'})}${Button('Annuler',{style:'secondary','data-close':'1'})}`),
  resetok:()=>{closeLayers();st.resetAll();go('welcome');},
};

function stepper(key,delta){
  const [k,id]=key.split(':');
  if(k==='portions'){ui.portions=Math.max(1,(ui.portions??L.portionsFor())+delta);render(false);return;}
  if(k==='restes'){ui.restes=Math.max(0,(ui.restes||0)+delta);render(false);return;}
  if(k==='mqty'){const u=ui.form.unit||ui.scanned?.unit;const step=['g','ml'].includes(u)?50:1;ui.form.qty=Math.max(step,(ui.form.qty??1)+delta*step);render(false);return;}
  if(k==='pq'){const p=st.get('products',id);const step=['g','ml'].includes(p.unit)?50:1;st.put('products',{...p,qty:Math.max(0,(p.qty??1)+delta*step),low:false});return;}
  if(k==='por'){const a=[...st.setting('portions',[4,3,3,3,4,3,3])];a[id]=Math.max(1,a[id]+delta);st.setSetting('portions',a);return;}
  if(k==='imp'){const x=ui.imported[id];const step=['g','ml'].includes(x.unit)?50:1;x.qty=Math.max(0,(x.qty??1)+delta*step);render(false);}
}
function react(id,v){L.setReaction(id,v);if(route==='discover')toast(v?L.RX[v][0]:'Avis retiré');}

/* ---------- minuteur ---------- */
let tmr=null;
function startTimer(){stopTimer();ui.cook.run=true;tmr=setInterval(()=>{ui.cook.left--;const el=document.getElementById('tm');
  if(el)el.textContent=String(Math.floor(Math.max(0,ui.cook.left)/60)).padStart(2,'0')+':'+String(Math.max(0,ui.cook.left)%60).padStart(2,'0');
  if(ui.cook.left<=0){stopTimer();ui.cook.left=0;ring();toast('Minuteur terminé !');render(false);}},1000);render(false);}
function stopTimer(){clearInterval(tmr);tmr=null;if(ui.cook)ui.cook.run=false;}
function ring(){try{navigator.vibrate&&navigator.vibrate([400,150,400,150,400])}catch(e){}
  try{const a=new AudioContext();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.25,a.currentTime+t);o.start(a.currentTime+t);o.stop(a.currentTime+t+.25);});}catch(e){}}
let lock=null;async function wake(on){try{if(on&&'wakeLock' in navigator)lock=await navigator.wakeLock.request('screen');else{lock?.release();lock=null;}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&route==='cook')wake(true);});

/* ---------- Découvrir : glisser ---------- */
function bindSwipe(){const c=document.getElementById('card');if(!c)return;const id=c.querySelector('[data-card]')?.dataset.id;const stamp=document.getElementById('stamp');
  let x0,y0,dx=0,dy=0,drag=false;const k=(lim)=>Math.abs(dx)>Math.abs(dy)?(dx>lim?'like':dx<-lim?'no':null):(dy<-lim?'love':dy>lim?'meh':null);
  c.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;drag=true;dx=dy=0;c.setPointerCapture(e.pointerId);c.style.transition='none';});
  c.addEventListener('pointermove',e=>{if(!drag)return;dx=e.clientX-x0;dy=e.clientY-y0;c.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/20}deg)`;const v=k(40);stamp.style.opacity=v?1:0;if(v)stamp.textContent=L.RX[v][0];});
  c.addEventListener('pointerup',()=>{drag=false;c.style.transition='';const v=k(90);if(v){react(id,v);}else{c.style.transform='';stamp.style.opacity=0;if(Math.abs(dx)<6&&Math.abs(dy)<6)go('recipe/'+id);}});
  c.addEventListener('click',e=>e.stopPropagation(),true);
  c.addEventListener('keydown',e=>{const m={ArrowRight:'like',ArrowLeft:'no',ArrowUp:'love',ArrowDown:'meh'}[e.key];if(m){e.preventDefault();react(id,m);}if(e.key==='Enter')go('recipe/'+id);});}

/* ---------- scanner code-barres ---------- */
let stream=null,scanLoop=null;
async function startScan(){const v=document.getElementById('video');const msg=document.getElementById('scanmsg');
  if(!('BarcodeDetector' in window)){msg.textContent='Ce navigateur ne lit pas les codes-barres : tapez le code ci-dessous.';return;}
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});v.srcObject=stream;await v.play();
    const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});
    scanLoop=setInterval(async()=>{try{const r=await det.detect(v);if(r[0]){stopScan();try{navigator.vibrate&&navigator.vibrate(60)}catch(e){};lookup(r[0].rawValue);}}catch(e){}},350);
  }catch(e){msg.textContent='Caméra indisponible ('+e.name+'). Autorisez la caméra ou tapez le code.';}}
function stopScan(){clearInterval(scanLoop);scanLoop=null;stream?.getTracks().forEach(t=>t.stop());stream=null;}
async function lookup(ean){if(!ean)return;const msg=document.getElementById('scanmsg');if(msg)msg.textContent='Recherche du produit…';
  try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${ean}.json?fields=product_name_fr,product_name,brands,quantity,image_front_small_url,nutriscore_grade,nova_group,labels_tags,categories_tags`).then(r=>r.json());
    if(r.status!==1){if(msg)msg.textContent='Produit inconnu ('+ean+'). Ajoutez-le à la main.';ui.form={name:'',};setTimeout(()=>go('manual'),1500);return;}
    const p=r.product;const name=p.product_name_fr||p.product_name||'Produit '+ean;const key=L.guessKey(name);
    const cats=(p.categories_tags||[]).join(' ');const place=/frozen|surgel/.test(cats)?'congelo':/dairy|cheese|yogurt|fresh|tofu|eggs|fruits|vegetables/.test(cats)?'frigo':'placard';
    ui.scanned={ean,name,key,brand:p.brands,size:p.quantity,img:p.image_front_small_url,nutri:p.nutriscore_grade&&p.nutriscore_grade.length===1?p.nutriscore_grade:null,nova:p.nova_group,bio:(p.labels_tags||[]).some(l=>/organic|bio/.test(l)),labels:(p.labels_tags||[]).slice(0,4).map(l=>l.replace(/^..:/,'')).join(', '),unit:key?L.ingUnit(key):'pc',place};
    ui.form={};go('scanned');
  }catch(e){if(msg)msg.textContent='Pas de connexion : réessayez ou ajoutez à la main.';}}

/* ---------- ticket / facture ---------- */
function bindDrop(){const z=document.getElementById('drop');if(!z)return;
  ['dragenter','dragover'].forEach(ev=>z.addEventListener(ev,e=>{e.preventDefault();z.classList.add('over');}));
  ['dragleave','drop'].forEach(ev=>z.addEventListener(ev,e=>{e.preventDefault();z.classList.remove('over');}));
  z.addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(f)handleFile(f,z.querySelector('input').dataset.file);});}
async function handleFile(file,kind){if(!file)return;const msg=document.getElementById('impmsg');const say=t=>{if(msg)msg.textContent=t;};
  try{let items=[];
    if(file.type==='application/pdf'){say('Lecture du PDF…');const text=await pdfText(file);items=parseInvoiceText(text);
      if(!items.length&&st.syncEnabled()){say('Analyse par l’IA…');items=await st.parseReceipt(file,kind);}}
    else{if(!st.syncEnabled()){say('La lecture des photos arrivera quand la base partagée sera branchée.');return;}say('Analyse du ticket par l’IA… (≈ 10 s)');items=await st.parseReceipt(file,kind);}
    ui.imported=items.map(x=>{const key=x.key||L.guessKey(x.name);return {name:x.name,key,qty:x.qty??1,unit:x.unit||(key?L.ingUnit(key):'pc'),keep:true};});
    if(!ui.imported.length){say('Aucun produit reconnu. Essayez une photo plus nette, ou ajoutez à la main.');return;}
    go('imported');
  }catch(e){console.error(e);say('Échec de la lecture : '+e.message);}}
async function pdfText(file){const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs';
  const doc=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise;let out='';
  for(let i=1;i<=doc.numPages;i++){const c=await (await doc.getPage(i)).getTextContent();
    const rows={};for(const it of c.items){const y=Math.round(it.transform[5]/3);(rows[y]??=[]).push([it.transform[4],it.str]);}
    out+=Object.keys(rows).sort((a,b)=>b-a).map(y=>rows[y].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(' ')).join('\n')+'\n';}
  return out;}
// Heuristique générique : lignes « produit … quantité … prix ». À affiner avec une vraie facture La Fourche.
function parseInvoiceText(text){const skip=/total|tva|livraison|sous-total|facture|commande|adresse|client|remise|paiement|page|siret|frais/i;const out=[];
  for(const raw of text.split('\n')){const l=raw.replace(/\s+/g,' ').trim();if(l.length<4||skip.test(l))continue;
    const m=l.match(/^(.{3,80}?)\s+(\d{1,2})\s+\d+[.,]\d{2}\s*€?/)||l.match(/^(\d{1,2})\s*[x×]\s+(.{3,80}?)\s+\d+[.,]\d{2}/);
    if(!m)continue;const [name,q]=/^\d/.test(m[1])?[m[2],m[1]]:[m[1],m[2]];
    out.push({name:name.replace(/\s*-\s*\d+\s*(g|kg|ml|cl|l)\b.*$/i,'').trim(),qty:Number(q)});}
  return out;}

async function setRecipePhoto(id,f){if(!f)return;try{const bmp=await createImageBitmap(f);const k=Math.min(1,900/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');
  c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  st.setSetting('photo:'+id,c.toDataURL('image/jpeg',.72));toast('Photo mise à jour');}catch(e){toast('Impossible de lire cette image');}}
/* ---------- import d'une recette partagée ---------- */
const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(blob);});
async function shrink(blob,max=1600){try{const bmp=await createImageBitmap(blob);const k=Math.min(1,max/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',.85));}catch(e){return blob;}}
async function addImportImages(files){ui.shared=ui.shared||{images:[]};ui.shared.images=ui.shared.images||[];
  for(const f of [...files].slice(0,6-ui.shared.images.length)){const s=await shrink(f);ui.shared.images.push({mime:'image/jpeg',data:await b64(s)});}render(false);}
async function loadShared(){if(ui.sharedLoaded)return;ui.sharedLoaded=true;ui.importMsg=null;
  try{const c=await caches.open('gm-share');const r=await c.match('./__shared.json');if(!r){ui.shared=ui.shared||{images:[]};render(false);return;}
    const d=await r.json();const imgs=[];for(let i=0;i<(d.images||0);i++){const x=await c.match('./__shared-'+i);if(x)imgs.push({mime:'image/jpeg',data:await b64(await shrink(await x.blob()))});}
    await c.delete('./__shared.json');for(let i=0;i<6;i++)await c.delete('./__shared-'+i);
    const all=[d.url,d.text,d.title].join(' ');const url=d.url||(all.match(/https?:\/\/\S+/)||[''])[0];
    const text=[d.title,d.text].join('\n').replace(/https?:\/\/\S+/g,'').trim();
    ui.shared={url,text,images:imgs};render(false);
    if(!st.me())return;runImport(text);
  }catch(e){console.error(e);ui.shared=ui.shared||{images:[]};render(false);}}
async function runImport(extra){const sh=ui.shared||{};if(!sh.url&&!extra&&!(sh.images||[]).length){toast('Colle un lien, la légende ou ajoute des captures');return;}
  ui.importing=true;ui.importMsg=null;render(false);
  try{const d=await st.importRecipe({url:sh.url||null,text:[sh.text,extra].filter(Boolean).join('\n')||null,images:sh.images||[]});
    ui.importing=false;
    if(!d.recipe){ui.importMsg=sh.url&&/instagram/.test(sh.url)?'Instagram n’a pas donné la légende de ce post.':'Aucune recette trouvée.';render(false);return;}
    const r=L.fromImport(d.recipe,sh.url);st.put('recipes',r);
    if(d.photo?.data)try{const bl=await (await fetch('data:'+d.photo.mime+';base64,'+d.photo.data)).blob();const sm=await shrink(bl);
      const c=await new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(sm);});st.setSetting('photo:'+r.id,c);}catch(e){console.warn(e);}ui.shared=null;ui.sharedLoaded=false;ui.portions=null;
    toast('« '+r.title+' » ajoutée à Nos recettes');go('recipe/'+r.id);
  }catch(e){ui.importing=false;ui.importMsg=/import-recipe|404|Failed to send/i.test(e.message)?'La fonction d’import n’est pas encore installée dans Supabase.':'Échec : '+e.message;render(false);}}
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#/shared'))ui.sharedLoaded=false;});

/* ---------- démarrage ---------- */
[route,params]=parse();
if(route==='household'&&params[0]){sessionStorage.setItem('gm-join',params[0].toUpperCase());}
if(!st.me())location.hash='#/welcome';
render(true);
st.startSync();
if('serviceWorker' in navigator&&location.protocol==='https:'){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{});});}).catch(()=>{});
  // Nouvelle version installée : on recharge une fois pour l'afficher (sauf en pleine cuisine).
  let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||route==='cook')return;reloaded=true;location.reload();});
}
// avis à la réouverture : au moins 1 h après la fin de la recette
function maybeReview(){const p=st.setting('pendingReview',null);if(p&&Date.now()-p.at>3600e3&&route==='home'&&!ui.reviewShown){ui.reviewShown=true;go('review');}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)maybeReview();});maybeReview();
