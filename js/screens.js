import * as st from './store.js';
import * as L from './logic.js';
import {AISLES,PLACES,SHOPS,ING,COMMON,PHOTO_BANK} from './data.js';
import {esc,icon,Button,IconButton,Chip,Choice,Segmented,Stepper,Toggle,Avatar,Search,Progress,SectionHeader,Banner,TimeCard,Reactions,StatTile,Photo,Metas,RecipeCard,RecipeTile,RecipeRow,ProductRow,TaskRow,TabBar,Header,TitleHeader,Sticky} from './ui.js';

// état d'interface (non partagé)
export const ui={tab:{},q:'',cook:{step:0,left:0,run:false},portions:null,form:{},imported:[],deck:0,init:[...COMMON.slice(0,0)]};
export const SC={};
const greet=()=>{const h=new Date().getHours();return h<5?'Bonne nuit':h<18?'Bonjour':'Bonsoir'};
const pluralize=(n,s,p)=>`${n} ${n>1?(p||s+'s'):s}`;
const today=()=>new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});

/* ============ Lancement ============ */
SC.welcome=()=>({nav:false,html:`
 ${Photo(PHOTO_BANK.welcome,'','Légumes sur une table')}
 <h1 class="display">Garde-manger<br><span class="mute">cuisiner avec ce qu’on a.</span></h1>
 <div class="stack-8">${[['clock','Ce soir : une idée selon votre temps et votre stock'],['shopping-cart','Courses : 14 recettes chacun, une liste prête'],['heart','Des propositions qui apprennent vos goûts']].map(([i,t])=>`<div class="row">${icon(i,20)}<span class="label">${t}</span></div>`).join('')}</div>
 <h2>Qui es-tu ?</h2>
 <div class="btns">${L.MEMBERS.map(m=>Button(m,{style:'secondary','data-act':'setme','data-v':m})).join('')}</div>`,
 css:'welcome'});

SC.household=()=>{const sync=st.syncEnabled();return {nav:false,html:`
 ${Header('Notre foyer',{back:'welcome'})}
 <h1 class="display">On partage<br><span class="mute">le même stock.</span></h1>
 ${sync?`<div class="card"><h2>Premier de vous deux ?</h2><p class="sec">Crée le foyer, puis donne le code à ${L.other()}.</p>${Button('Créer notre foyer',{'data-act':'createhh'})}</div>
 <div class="card"><h2>${L.other()} l’a déjà créé ?</h2><label class="field"><span>Code du foyer</span><input class="input" id="hhcode" autocomplete="off" autocapitalize="characters" placeholder="ex. K7P2QX" value="${esc(sessionStorage.getItem('gm-join')||'')}"></label>${Button('Rejoindre',{style:'secondary','data-act':'joinhh'})}</div>`
 :Banner('info','Mode téléphone seul','La base partagée n’est pas encore branchée : tes données restent sur ce téléphone. On pourra les envoyer dans le foyer plus tard.')+Button('Continuer',{'data-go':'stockstart'})}`}};

SC.stockstart=()=>{const sel=new Set(ui.init);return {nav:false,html:`
 ${Header('Remplir le stock',{back:'household'})}
 <h1 class="display">Qu’avez-vous<br><span class="mute">déjà à la maison ?</span></h1>
 <p class="sec">Touchez ce que vous avez. Les quantités se règlent ensuite dans Stock. Vous pourrez aussi scanner les codes-barres.</p>
 <div class="chips">${COMMON.map(k=>`<button class="chip ${sel.has(k)?'on':''}" aria-pressed="${sel.has(k)}" data-act="initpick" data-v="${k}">${sel.has(k)?icon('check',16):''}${esc(L.ingName(k))}</button>`).join('')}</div>
 ${Sticky(Button(sel.size?`Ajouter ${pluralize(sel.size,'produit')}`:'Passer',{'data-act':'initdone'}))}`}};

SC.hhcode=()=>{const {code}=st.household();return {nav:false,html:`
 ${Header('Notre foyer',{back:null})}
 <h1 class="display">Le foyer est créé.<br><span class="mute">Envoie le code à ${L.other()}.</span></h1>
 <div class="card xl" style="align-items:center;text-align:center">
  <span class="caption">Code du foyer</span>
  <div style="font:700 44px/1 var(--font);letter-spacing:.18em;font-variant-numeric:tabular-nums" aria-label="Code : ${esc((code||'').split('').join(' '))}">${esc(code||'—')}</div>
  <div class="btns" style="width:100%">${Button('Partager',{icon:'share','data-act':'sharecode'})}${Button('Copier',{style:'secondary',icon:'doc','data-act':'copycode'})}</div>
 </div>
 <p class="sec">${L.other()} ouvre le lien reçu (le code se remplit tout seul) ou colle le code dans « Rejoindre ». Tu retrouves ce code dans Réglages.</p>
 ${Sticky(Button('Continuer',{'data-go':'stockstart'}))}`}};

/* ============ Accueil ============ */
SC.home=()=>{const exp=L.expiringSoon();const p=L.portionsFor();const ot=L.other();
 const mine=L.picksOf(st.me()).length,theirs=L.picksOf(ot).length;
 const all=L.reserve().map(r=>({r,a:L.availability(r,3)}));const doable=all.filter(x=>!x.a.missing.length).length;
 const expKeys=new Set(exp.map(x=>x.key));const usingExp=all.filter(x=>x.a.items.some(i=>expKeys.has(i.key)&&i.status!=='missing')).length;
 const seen=new Set();const toRate=st.all('cooked').sort((x,y)=>y.at-x.at).filter(c=>Date.now()-c.at<14*864e5&&!L.reactionOf(c.recipe)&&!seen.has(c.recipe)&&seen.add(c.recipe)).map(c=>L.recipe(c.recipe)).filter(Boolean)[0];
 const discover=L.recipes().filter(r=>!L.reactionOf(r.id)&&!st.all('cooked').some(c=>c.recipe===r.id)).sort((x,y)=>(L.reactionOf(y.id,ot)==='love'?2:L.reactionOf(y.id,ot)==='like'?1:0)-(L.reactionOf(x.id,ot)==='love'?2:L.reactionOf(x.id,ot)==='like'?1:0)).slice(0,8);
 const reminders=(st.setting('pendingReview',null)?1:0)+(Date.now()-st.setting('lastCheck',0)>6*864e5&&L.products().length?1:0)+(exp.length?1:0);
 return {active:'home',html:`
 <header class="header"><div><div class="caption">${esc(today().replace(/^./,c=>c.toUpperCase()))}</div><h1>${greet()} ${esc(st.me())}</h1></div>
  <div class="row" style="gap:8px">${IconButton('bell',reminders?`Rappels, ${reminders} nouveaux`:'Rappels',{'data-go':'notifs',dot:!!reminders})}${Avatar(st.me()[0],{'data-go':'profile','aria-label':'Mon profil'})}</div></header>
 <section class="card" aria-labelledby="qtime"><h2 id="qtime" class="title-l">Tu as le temps ce soir ?</h2>
  <p class="caption">${p} portions : vos 2 dîners + la lunchbox de Flo${p>3?' + ton déjeuner de télétravail':''}</p>
  <div class="tc">
   ${TimeCard('Oui','45 min et +','ok','fire',{'data-go':'tonight/long'})}
   ${TimeCard('Un peu','~25 min','hi','clock',{'data-go':'tonight/mid'})}
   ${TimeCard('Pas du tout','15 min ou restes','al','pot',{'data-go':'quick'})}
 </div></section>
 ${toRate?Banner('tip',`C’était comment, ${toRate.title} ?`,'Ton avis améliore les propositions.',{icon:'star',action:Button('Noter',{size:'m','data-go':'review/'+toRate.id})}):''}
 ${SectionHeader('À faire')}
 <div class="list">
  <button class="task" data-go="pick" style="${mine<14?'box-shadow:inset 0 0 0 2px var(--bg-inverse)':''}">${icon('shopping-cart',24)}<span class="grow"><b class="strong" style="display:block">Préparer mes courses</b><span class="caption">${ot} ${theirs>=14?'a fini ✓':theirs+'/14'} · toi ${mine}/14</span></span>${icon('chevron-right',20)}</button>
  ${doable<3?`<button class="task" data-go="courses">${icon('fridge',24)}<span class="grow"><b class="strong" style="display:block">Plus beaucoup de frais</b><span class="caption">De quoi faire ${pluralize(doable,'dîner')} · courses de frais</span></span>${icon('chevron-right',20)}</button>`:''}
 </div>
 ${discover.length?SectionHeader('Vous aimerez peut-être','Découvrir',{'data-go':'discover'})+`<div class="hscroll">${discover.map(r=>RecipeTile(r,{'data-go':'recipe/'+r.id,metas:[['clock',r.time+' min'],r.cuisine?['sparkles',r.cuisine]:null]})).join('')}</div>`:''}
 ${SectionHeader('En un coup d’œil')}
 <div class="row">${StatTile(pluralize(all.length,'recette'),`Réserve · ${doable} faisable${doable>1?'s':''} ce soir`,'book-open',{'data-go':'recipes'})}</div> ${SectionHeader('À consommer vite',exp.length?pluralize(exp.length,'produit'):null,{'data-go':'stock'})}
 <div class="card">${exp.length?`<div class="chips">${exp.slice(0,6).map((x,i)=>Chip(`${x.name} · ${L.daysLeft(x)<=0?'aujourd’hui':L.daysLeft(x)+' j'}`,{state:i===0?'on':''})).join('')}</div>
  ${usingExp?`<button class="link" style="text-align:left;padding-bottom:0" data-go="tonight/long">${pluralize(usingExp,'recette')} de la réserve ${usingExp>1?'les utilisent':'les utilise'} ›</button>`:''}`
  :'<p class="sec">Rien d’urgent. Ajoutez les dates limites dans Stock pour être prévenus.</p>'}</div>
`}};

/* ============ Ce soir ============ */
SC.tonight=([time='mid'])=>{const list=L.propose(time);const i=(ui.tonightIdx||0)%Math.max(list.length,1);const top=list[i];
 const label={long:'« Oui »',mid:'« Un peu »'}[time];
 if(!top)return {active:'home',html:`${Header('Ce soir · '+label,{back:'home'})}<div class="empty">${icon('book-open',32)}<p>${L.reserve().length?'Aucune de nos recettes ne tient dans ce temps-là.':'Nos recettes est vide : aimez des recettes dans Découvrir pour recevoir des propositions.'}</p>${Button('Découvrir des recettes',{style:'secondary','data-go':'discover'})}</div>`};
 const {r,a,usesExp,fresh}=top;const taste=top.why;const why=usesExp.length?`Utilise ${usesExp.slice(0,2).join(' et ')} à consommer vite.`:a.missing.length?`Il manque ${a.missing.map(m=>m.name).slice(0,3).join(', ')}.`:'Tout est dans le stock.';
 const others=list.filter((_,j)=>j!==i).slice(0,3);
 return {active:'home',html:`
 ${Header('Ce soir · '+label,{back:'home',right:IconButton('swap','Autre idée',{'data-act':'nextidea'})})}
 ${RecipeCard(r,{badge:a.missing.length?`${a.ok}/${a.total} en stock`:'Tout en stock',metas:[['clock',r.time+' min'],['user',L.portionsFor()+' parts'],...whoLikes(r)],'data-go':'recipe/'+r.id})}
 ${Banner(a.missing.length?'info':'tip',why,taste||(fresh?'Nouvelle pour vous, proche de ce que vous aimez.':null),{icon:fresh?'sparkles':undefined})}
 ${Button('On cuisine ça',{'data-go':'recipe/'+r.id})}
 ${inventCard(time)}
 ${others.length?SectionHeader('Autres idées')+`<div class="list">${others.map(o=>RecipeRow(o.r,`${o.fresh?'Nouvelle · ':''}${o.r.time} min · ${o.a.missing.length?'manque '+o.a.missing.length:'tout en stock'}`,{'data-go':'recipe/'+o.r.id})).join('')}</div>`:''}`}};
function inventCard(time){const P=L.tasteProfile();
 return `<div class="card" style="gap:12px"><div class="row">${icon('sparkles',24)}<div class="grow"><b class="strong" style="display:block">Une recette inventée pour vous</b><span class="caption">${P.n?'D’après vos '+P.n+' avis'+(P.lovedCuisines.length?' (vous aimez : '+P.lovedCuisines.slice(0,2).join(', ').toLowerCase()+')':'')+' et ce qu’il y a dans le stock.':'Notez quelques recettes dans Découvrir pour qu’elle vous ressemble.'}</span></div></div>
 ${Button(ui.inventing?'Création en cours… (≈ 15 s)':'Inventer avec notre stock',{style:'secondary',icon:ui.inventing?undefined:'sparkles','data-act':'invent','data-v':time,disabled:!!ui.inventing})}</div>`;}
function whoLikes(r){return L.MEMBERS.map(m=>{const v=L.reactionOf(r.id,m);return v==='love'||v==='like'?[v==='love'?'heart':'star',m]:null}).filter(Boolean);}

SC.quick=()=>{const left=L.leftovers();const fast=L.propose('short').slice(0,4);return {active:'home',html:`
 ${Header('Pas le temps',{back:'home'})}
 <h1 class="display">Le plus simple<br><span class="mute">d’abord.</span></h1>
 ${left.length?`${SectionHeader('Restes au frigo')}<div class="list">${left.map(p=>ProductRow(p,{'data-act':'eatleft','data-id':p.id},'<span class="btn m">Réchauffer</span>')).join('')}</div>`:Banner('info','Pas de restes enregistrés','Après une recette, indiquez les portions restantes : elles apparaîtront ici.')}
 ${SectionHeader('Prêt en 15 minutes')}
 ${fast.length?`<div class="list">${fast.map(o=>RecipeRow(o.r,`${o.r.time} min · ${o.a.missing.length?'manque '+o.a.missing.length:'tout en stock'}`,{'data-go':'recipe/'+o.r.id})).join('')}</div>`:'<p class="sec">Aucune recette de 15 min pour l’instant.</p>'}`}};

/* ============ Recette ============ */
SC.recipe=([id])=>{const r=L.recipe(id);if(!r)return SC.recipes();const p=ui.portions??L.portionsFor();const a=L.availability(r,p);
 return {nav:false,full:true,html:`
 <div style="position:relative">${Photo(r.photo,'',r.title,'height:320px;border-radius:0;',r.fb)}
  <div class="header" style="position:absolute;top:calc(env(safe-area-inset-top) + 16px);left:16px;right:16px">${IconButton('arrow-left','Retour',{'data-go':'back'})}${IconButton('heart',L.reactionOf(r.id)==='love'?'Retirer des coups de cœur':'Coup de cœur',{'data-act':'love','data-id':r.id})}</div>
  <label class="btn secondary" style="position:absolute;right:16px;bottom:48px;width:auto;min-height:40px;padding:8px 14px;font-size:14px">${icon('camera',18)}Changer la photo<input type="file" hidden accept="image/*" data-file="rphoto" data-id="${esc(r.id)}"></label></div>
 <div class="card xl" style="margin-top:-32px;position:relative;border-radius:32px 32px 0 0;min-height:60dvh;gap:20px;padding-bottom:140px">
  <h1>${esc(r.title)}</h1>
  <div class="chips">${Chip(r.time+' min',{icon:'clock'})}${r.cuisine?Chip(r.cuisine):''}${r.side?Chip('Accompagnement',{state:'hi'}):''}${r.adapted?Chip('Version végé adaptée',{state:'ok'}):''}${r.generated?Chip('Inventée par l’IA',{icon:'sparkles',state:'hi'}):''}${whoLikes(r).map(([ic,m])=>Chip(m,{icon:ic,state:'hi'})).join('')}${r.sample?Chip('Exemple'):''}</div>
  ${r.desc?`<p class="sec">${esc(r.desc)}</p>`:''}
  ${r.note?Banner('info','À savoir',r.note):''}
  <div class="between"><div><div class="strong">Portions</div><div class="caption">${p>3?'Dîners + lunchbox + déjeuner de demain':'2 dîners + 1 lunchbox'}</div></div>${Stepper(p,'portions',{label:'Portions'})}</div>
  ${a.missing.length?Banner('warn',`Il manque ${pluralize(a.missing.length,'ingrédient')}`,a.missing.map(m=>m.name).join(', '),{action:Button('À la liste',{size:'m','data-act':'missing','data-id':r.id})}):Banner('tip','Tout est dans le stock',null)}
  ${SectionHeader(`Ingrédients · ${a.ok}/${a.total}`)}
  <div class="list">${a.items.map(i=>`<div class="between" style="padding:4px 0"><span class="body">${esc(i.name)} <span class="sec">· ${esc(L.fmtQty(i.qty,i.unit))}</span></span>${i.status==='ok'?Chip('En stock',{state:'ok'}):i.status==='low'?Chip('Peut-être juste',{state:'hi'}):Chip('Manque',{state:'alert'})}</div>`).join('')}</div>
  ${r.draft?Banner('tip','Elle vous plaît ?','Gardez-la : elle rejoint Nos recettes et sera reproposée.',{action:Button('Garder',{size:'m','data-act':'keepgen','data-id':r.id})}):''}
  ${r.source?`<a class="link" href="${esc(r.source)}" target="_blank" rel="noopener">${icon('link',16)} Recette d’origine</a>`:''}
  ${SectionHeader('Ton avis')}${Reactions(L.reactionOf(r.id),{'data-id':r.id})}
 </div>
 ${Sticky(Button(`Commencer · ${r.steps.length} étapes`,{style:'accent',icon:'play','data-act':'startcook','data-id':r.id}))}`}};

SC.cook=([id])=>{const r=L.recipe(id);const s=r.steps[ui.cook.step];const n=r.steps.length;const last=ui.cook.step===n-1;const p=ui.portions??L.portionsFor();
 const items=L.scaled(r,p).filter(i=>(s.ing||[]).includes(i.key));const t=ui.cook.left;const mm=String(Math.floor(t/60)).padStart(2,'0'),ss=String(t%60).padStart(2,'0');
 return {nav:false,html:`
 ${Header(r.title,{back:null,right:IconButton('doc','Tous les ingrédients',{'data-act':'allings','data-id':r.id})}).replace('<span style="width:48px"></span>',IconButton('x','Quitter la recette',{'data-act':'quitcook'}))}
 <div class="dots" aria-hidden="true">${r.steps.map((_,i)=>`<i class="${i<=ui.cook.step?'on':''}"></i>`).join('')}</div>
 <div class="stepcard"><div class="label-s" style="color:var(--accent-primary)">Étape ${ui.cook.step+1} sur ${n}</div><p class="big" aria-live="polite">${esc(s.t)}</p>
  ${items.length?`<div><div class="caption">Pour cette étape</div><div class="label">${items.map(i=>esc(i.name)+' · '+esc(L.fmtQty(i.qty,i.unit))).join(' · ')}</div></div>`:''}</div>
 ${s.timer?`<div class="timer ${ui.cook.run?'run':''}">${icon('clock',28)}<span class="t" id="tm" role="timer">${mm}:${ss}</span>${ui.cook.run?IconButton('pause','Mettre en pause',{'data-act':'tm','data-v':'pause'}):IconButton('play',t<s.timer?'Reprendre':'Lancer le minuteur',{'data-act':'tm','data-v':'start'})}${IconButton('plus','Ajouter une minute',{'data-act':'tm','data-v':'plus'})}</div>`:''}
 ${Sticky(`<div class="btns">${ui.cook.step>0?Button('Précédente',{style:'secondary','data-act':'stepd','data-v':-1}):''}${last?Button('Terminé',{style:'accent',icon:'check','data-act':'finishcook','data-id':r.id}):Button('Suivante',{'data-act':'stepd','data-v':1})}</div>`)}`}};

SC.done=([id])=>{const r=L.recipe(id);const log=ui.consumed||[];return {nav:false,html:`
 <div class="empty" style="padding-top:24px"><div class="avatar" style="width:84px;height:84px;border-radius:50%;background:var(--accent-primary);color:#fff">${icon('check',40)}</div><h1 class="display">Bon appétit !</h1></div>
 <div class="card"><div class="between"><h2>Retiré du stock</h2>${Button('Corriger',{style:'ghost',size:'m','data-go':'stock'})}</div><p class="sec">${log.length?esc(log.join(' · ')):'Rien à retirer : ces ingrédients n’étaient pas dans le stock.'}</p></div>
 <div class="card"><div class="between"><div><h2>Il reste des portions ?</h2><p class="caption">Elles iront dans Stock › Restes</p></div>${Stepper(ui.restes||0,'restes',{label:'Portions restantes'})}</div></div>
 <p class="caption" style="text-align:center">On vous demandera votre avis la prochaine fois que vous ouvrirez l’app.</p>
 ${Sticky(Button('Terminer',{'data-act':'closedone','data-id':r?.id}))}`}};

SC.review=([id])=>{const pend=st.setting('pendingReview',null);const r=L.recipe(id||pend?.recipe);if(!r)return SC.home();
 const theirs=L.reactionOf(r.id,L.other());return {nav:false,html:`
 ${Header('Le dernier repas',{back:'home'})}
 ${RecipeCard(r,{metas:[['clock',r.time+' min']]})}
 <h1 class="display">C’était<br><span class="mute">comment ?</span></h1>
 ${Reactions(L.reactionOf(r.id),{'data-id':r.id})}
 <p class="caption">${L.other()} : ${theirs?L.RX[theirs][0]:'pas encore d’avis'}</p>
 ${Sticky(Button('Valider',{'data-act':'closereview','data-id':r.id}))}`}};

/* ============ Recettes ============ */
const recTabs=cur=>Segmented([['recipes','Nos recettes'],['discover','Découvrir'],['favs','Favoris']],cur,{'data-act':'gotab'});
SC.recipes=()=>{const f=ui.tab.rf||'all';const res=L.reserve();const q=(ui.q||'').trim();
 let list=(q?res.filter(r=>L.matches(r,q)):res).map(r=>({r,a:L.availability(r,3)}));
 const resIds=new Set(res.map(r=>r.id));const more=q?L.recipes().filter(r=>!resIds.has(r.id)&&L.matches(r,q)):[];
 if(f==='ok')list=list.filter(x=>!x.a.missing.length);if(f==='fast')list=list.filter(x=>x.r.time<=25);
 return {active:'recipes',html:`
 ${TitleHeader('Recettes',res.length?pluralize(res.length,'recette')+' dans nos recettes':'Nos recettes',IconButton('plus','Ajouter une recette',{'data-go':'addrecipe'}))}
 ${recTabs('recipes')}
 ${!res.length?`<div class="empty">${icon('heart',40)}<p class="strong">Nos recettes est encore vide</p><p>Les recettes que vous aimez dans Découvrir (« J’aime » ou « Coup de cœur ») arrivent ici.</p>${Button('Découvrir des recettes',{'data-go':'discover'})}</div>`:`${Search('Rechercher une recette…',ui.q,{'data-input':'q'})}
 <div class="chips">${[['all','Toutes'],['ok','Faisables maintenant'],['fast','Rapides']].map(([v,l])=>Chip(l,{as:'button',state:f===v?'on':'','data-act':'rf','data-v':v,'aria-pressed':f===v})).join('')}</div>
 <div id="results">${list.length?`<div class="grid2">${list.map(({r,a})=>RecipeTile(r,{'data-go':'recipe/'+r.id,metas:[['clock',r.time+' min'],a.missing.length?['shopping-cart','manque '+a.missing.length]:['check','en stock']]})).join('')}</div>`:(more.length?'':'<div class="empty">Aucune recette ne correspond.</div>')}
 ${more.length?`${SectionHeader('Pas encore dans nos recettes · '+more.length)}<div class="list">${more.map(r=>RecipeRow(r,r.time+' min'+(r.cuisine?' · '+r.cuisine:''),{'data-go':'recipe/'+r.id})).join('')}</div>`:''}</div>
 `}`}};

SC.discover=()=>{const pool=L.recipes().filter(r=>!L.reactionOf(r.id));const r=pool[0];
 return {active:'recipes',html:`
 ${TitleHeader('Recettes',pool.length?pluralize(pool.length,'recette')+' à noter':'Tout est noté')}
 ${recTabs('discover')}
 ${r?`<div class="deck"><div class="back"></div><div class="front" id="card" tabindex="0" role="group" aria-label="${esc(r.title)} : glisser à droite j’aime, à gauche pas pour nous, en haut coup de cœur, en bas bof"><span class="stamp" id="stamp"></span>${RecipeCard(r,{badge:r.cuisine,metas:[['clock',r.time+' min'],...whoLikes(r)],'data-id':r.id,'data-card':1})}</div></div>
 ${Reactions(null,{'data-id':r.id})}<p class="caption" style="text-align:center">Glissez la carte ou utilisez les boutons.</p>`
 :`<div class="empty">${icon('check-circle',40)}<p>Vous avez noté toutes les recettes.<br>Envoyez-en d’autres à ajouter !</p></div>`}`}};

SC.favs=()=>{const me=st.me();const list=L.recipes().filter(r=>['love','like'].includes(L.reactionOf(r.id,me)));
 return {active:'recipes',html:`${TitleHeader('Recettes','Favoris de '+me)}${recTabs('favs')}
 ${list.length?`<div class="list">${list.map(r=>RecipeRow(r,`${L.RX[L.reactionOf(r.id,me)][0]} · ${r.time} min`,{'data-go':'recipe/'+r.id})).join('')}</div>`:'<div class="empty">Pas encore de favoris : notez des recettes dans Découvrir.</div>'}`}};

SC.shared=()=>{const sh=ui.shared||{};const imp=ui.importing;return {nav:false,onMount:'shared',html:`
 ${Header('Recette partagée',{back:'recipes'})}
 <h1 class="display">${imp?'Lecture<br><span class="mute">de la recette…</span>':'Ajouter<br><span class="mute">à nos recettes.</span>'}</h1>
 ${sh.url?`<p class="caption" style="word-break:break-all">${esc(sh.url)}</p>`:''}
 ${sh.images?.length?`<div class="row wrap">${sh.images.map(im=>`<img src="data:${esc(im.mime)};base64,${im.data}" alt="Capture partagée" style="width:72px;height:96px;object-fit:cover;border-radius:12px">`).join('')}</div>`:''}
 ${imp?Banner('info','L’IA lit la recette (≈ 15 s)','Elle sera ajoutée à Nos recettes, avec ton « J’aime ».',{icon:'sparkles'})
 :ui.importMsg?Banner('warn',ui.importMsg,'Copie la légende (appui long sur le texte → Copier) et colle-la ci-dessous, ou partage des captures de la recette.'):''}
 ${imp?'':`<label class="field"><span>Légende ou texte de la recette (facultatif)</span><textarea class="input" id="imptext" placeholder="Colle ici la légende Instagram…">${esc(sh.pasted||'')}</textarea></label>
 <label class="btn secondary">${icon('camera',20)}Ajouter des captures<input type="file" hidden accept="image/*" multiple data-file="impimg"></label>
 ${Sticky(Button('Importer la recette',{icon:'sparkles','data-act':'runimport'}))}`}`}};

SC.addrecipe=()=>({nav:false,html:`
 ${Header('Ajouter une recette',{back:'recipes'})}
 <div class="card"><h2>Depuis un lien ou des captures</h2><p class="caption">Colle un lien (Instagram, site de recettes) ou la légende, et/ou ajoute des captures : l’IA crée la fiche et l’ajoute à Nos recettes. Sur Android, tu peux aussi faire « Partager → Garde-manger » depuis Instagram.</p>
  <button class="btn" data-act="newshare">${icon('sparkles',20)}Importer une recette</button></div>
 <h2>Ou à la main</h2>
 <label class="field"><span>Nom</span><input class="input" id="rt" placeholder="ex. Curry de pois chiches"></label>
 <label class="field"><span>Temps (minutes)</span><input class="input" id="rtime" type="number" inputmode="numeric" value="30"></label>
 <label class="field"><span>Ingrédients pour 3 portions (un par ligne)</span><textarea class="input" id="ring" placeholder="400 g pois chiches&#10;1 boîte lait de coco&#10;2 cs pâte de curry"></textarea></label>
 <label class="field"><span>Étapes (une par ligne)</span><textarea class="input" id="rsteps"></textarea></label>
 <label class="field"><span>Lien d’origine (facultatif)</span><input class="input" id="rsrc" type="url" placeholder="https://…"></label>
 ${Sticky(Button('Enregistrer',{'data-act':'saverecipe'}))}`});

/* ============ Stock ============ */
SC.stock=()=>{const place=ui.tab.place||'all';let ps=L.products().filter(p=>(p.qty??1)>0||p.low||place==='all');
 const counts=Object.fromEntries(Object.keys(PLACES).map(k=>[k,L.products().filter(p=>p.place===k&&(p.qty??1)>0).length]));
 if(place!=='all')ps=ps.filter(p=>p.place===place);if(ui.q)ps=ps.filter(p=>L.norm(p.name).includes(L.norm(ui.q).trim()));
 ps.sort((a,b)=>(L.daysLeft(a)??999)-(L.daysLeft(b)??999)||a.name.localeCompare(b.name));
 const exp=L.expiringSoon().length;const out=L.products().filter(p=>L.level(p)!=='ok').length;
 return {active:'stock',fab:true,html:`
 ${Date.now()-st.setting('lastCheck',0)>6*864e5&&L.products().length?Banner('info','Point stock de la semaine','2 min · un seul des deux suffit',{icon:'bell',action:Button('Faire',{size:'m','data-go':'stockcheck'})}):''}
 ${TitleHeader('Stock',pluralize(L.products().filter(p=>(p.qty??1)>0).length,'produit'),IconButton('check-circle','Point stock',{'data-go':'stockcheck'}))}
 ${Search('Rechercher dans le stock…',ui.q,{'data-input':'q'})}
 ${L.products().length?`<div class="row">${StatTile(exp,'à consommer vite','clock',{tone:exp?'al':'','data-act':'place','data-v':'all'})}${StatTile(out,'bas ou épuisés','warn',{'data-go':'courses'})}</div>`:''}
 <div class="hscroll chips">${[['all','Tout'],...Object.entries(PLACES)].map(([k,l])=>Chip(k==='all'?l:`${l} · ${counts[k]}`,{as:'button',state:place===k?'on':'','data-act':'place','data-v':k,'aria-pressed':place===k})).join('')}</div>
 <div id="results">${ps.length?`<div class="list">${ps.map(p=>ProductRow(p,{'data-go':'product/'+p.id})).join('')}</div>`
 :`<div class="empty">${icon('fridge',40)}<p>${L.products().length?'Rien ici.':'Le stock est vide.'}</p>${L.products().length?'':Button('Ajouter des produits',{style:'secondary','data-act':'fab'})}</div>`}</div>`}};

SC.product=([id])=>{const p=st.get('products',id);if(!p)return SC.stock();return {nav:false,html:`
 ${Header(p.name,{back:'stock',right:IconButton('trash','Supprimer',{'data-act':'delprod','data-id':p.id})})}
 <div class="card"><div class="between"><span class="strong">Quantité</span>${Stepper(p.qty??1,'pq:'+p.id,{unit:p.unit})}</div>
  <div class="field"><span>Unité</span><div class="chips">${['pc','g','kg','ml','l','boîte','pot','botte'].map(u=>Choice(u,p.unit===u,{'data-act':'punit','data-id':p.id,'data-v':u})).join('')}</div></div>
  <div class="field"><span>Rangé dans</span><div class="chips">${Object.entries(PLACES).map(([k,l])=>Choice(l,p.place===k,{'data-act':'pplace','data-id':p.id,'data-v':k})).join('')}</div></div>
  <label class="field"><span>À consommer avant</span><input class="input" type="date" value="${esc(p.exp||'')}" data-act="pexp" data-id="${p.id}"></label>
  <label class="field"><span>Correspond à l’ingrédient</span><select class="input" data-act="pkey" data-id="${p.id}"><option value="">— Aucun (pas utilisé dans les recettes)</option>${Object.entries(ING).sort((a,b)=>a[1][0].localeCompare(b[1][0])).map(([k,[n]])=>`<option value="${k}" ${L.keyOf(p)===k?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
  <div class="between"><span class="strong">Bientôt épuisé</span>${Toggle(p.low,'Bientôt épuisé',{'data-act':'plow','data-id':p.id})}</div>
 </div>
 ${p.nutri||p.nova||p.labels?`<div class="card"><h2>Fiche produit</h2>${p.nutri?`<div class="between"><span>Nutri-Score</span><b>${esc(p.nutri.toUpperCase())}</b></div>`:''}${p.nova?`<div class="between"><span>Transformation (NOVA)</span><b>${esc(p.nova)}/4</b></div>`:''}${p.labels?`<p class="caption">${esc(p.labels)}</p>`:''}<p class="caption">Source : Open Food Facts (base collaborative, parfois incomplète).</p></div>`:''}
 <p class="caption">Modifié par ${esc(p._by||'?')}${p._at?' · '+new Date(p._at).toLocaleDateString('fr-FR'):''}</p>`}};

SC.stockcheck=()=>{const ps=L.products().filter(p=>p.place!=='restes'&&(p.qty??1)>0).sort((a,b)=>a.name.localeCompare(b.name));ui.check=ui.check||{};
 return {nav:false,html:`
 ${Header('Point stock',{back:'stock',sub:'≈ 2 min · un seul des deux suffit'})}
 <p class="sec">Pour chaque produit : c’est bon, il en reste peu, ou c’est fini.</p>
 ${ps.length?ps.map(p=>{const v=ui.check[p.id]||'ok';return `<div class="card" style="gap:8px"><div class="between"><span class="strong">${esc(p.name)}</span><span class="caption">${esc(L.fmtQty(p.qty,p.unit))}</span></div><div class="chips">${[['ok','C’est bon'],['low','Il en reste peu'],['out','Fini']].map(([k,l])=>Choice(l,v===k,{'data-act':'chk','data-id':p.id,'data-v':k})).join('')}</div></div>`}).join(''):'<div class="empty">Le stock est vide.</div>'}
 ${Sticky(Button('Valider le point stock',{'data-act':'checkdone'}))}`}};

SC.manual=()=>{const f=ui.form;return {nav:false,html:`
 ${Header('Ajouter à la main',{back:'stock'})}
 <label class="field"><span>Produit</span><input class="input" id="mname" list="inglist" placeholder="ex. tofu, pâtes…" value="${esc(f.name||'')}" autocomplete="off"></label>
 <datalist id="inglist">${Object.values(ING).map(([n])=>`<option value="${esc(n)}">`).join('')}</datalist>
 <div class="card"><div class="between"><span class="strong">Quantité</span>${Stepper(f.qty??1,'mqty')}</div>
 <div class="field"><span>Unité</span><div class="chips">${['pc','g','kg','ml','l','boîte','pot','botte'].map(u=>Choice(u,(f.unit||'pc')===u,{'data-act':'mf','data-k':'unit','data-v':u})).join('')}</div></div>
 <div class="field"><span>Rangé dans</span><div class="chips">${Object.entries(PLACES).map(([k,l])=>Choice(l,(f.place||'frigo')===k,{'data-act':'mf','data-k':'place','data-v':k})).join('')}</div></div>
 <label class="field"><span>À consommer avant (facultatif)</span><input class="input" type="date" id="mexp" value="${esc(f.exp||'')}"></label></div>
 ${Sticky(Button('Ajouter au stock',{'data-act':'manualadd'}))}`}};

SC.scan=()=>({nav:false,html:`
 ${Header('Scanner un produit',{back:'stock'})}
 <div class="scanner"><video id="video" playsinline muted></video><div class="frame"></div></div>
 <p class="sec" id="scanmsg" aria-live="polite">Visez le code-barres.</p>
 <label class="field"><span>Ou tapez le code</span><div class="row"><input class="input grow" id="ean" inputmode="numeric" placeholder="3 017620 422003">${Button('OK',{size:'m','data-act':'eanok'})}</div></label>`,onMount:'scan'});

SC.scanned=()=>{const p=ui.scanned;if(!p)return SC.scan();return {nav:false,html:`
 ${Header('Produit reconnu',{back:'scan'})}
 <div class="row">${p.img?`<img src="${esc(p.img)}" alt="" style="width:80px;height:80px;object-fit:contain;border-radius:16px;background:#fff">`:''}<div><h1>${esc(p.name)}</h1><p class="caption">${esc([p.brand,p.size].filter(Boolean).join(' · '))}</p></div></div>
 <div class="chips">${p.nutri?Chip('Nutri-Score '+p.nutri.toUpperCase(),{state:'abde'.includes(p.nutri)&&'ab'.includes(p.nutri)?'ok':p.nutri==='c'?'hi':'alert'}):''}${p.nova?Chip('NOVA '+p.nova,{state:p.nova<=2?'ok':p.nova==3?'hi':'alert'}):''}${p.bio?Chip('Bio',{state:'ok'}):''}</div>
 <div class="card"><div class="between"><span class="strong">Quantité</span>${Stepper(ui.form.qty??1,'mqty')}</div>
 <div class="field"><span>Rangé dans</span><div class="chips">${Object.entries(PLACES).filter(([k])=>k!=='restes').map(([k,l])=>Choice(l,(ui.form.place||p.place)===k,{'data-act':'mf','data-k':'place','data-v':k})).join('')}</div></div></div>
 <p class="caption">Source : Open Food Facts. Résidus de pesticides et PFAS : aucune donnée fiable par produit.</p>
 ${Sticky(`<div class="btns">${Button('Ajouter + scanner',{style:'secondary','data-act':'scanadd','data-v':'again'})}${Button('Ajouter',{'data-act':'scanadd'})}</div>`)}`}};

SC.import=([kind='ticket'])=>{const inv=kind==='invoice';return {nav:false,html:`
 ${Header(inv?'Facture La Fourche':'Ticket de caisse',{back:'stock'})}
 <h1 class="display">${inv?'Déposez<br><span class="mute">la facture.</span>':'Photographiez<br><span class="mute">le ticket.</span>'}</h1>
 <label class="drop" id="drop">${icon(inv?'upload':'camera',32)}<span class="strong">${inv?'Glisser le PDF ici ou toucher pour choisir':'Prendre la photo'}</span><span class="caption">${inv?'PDF ou capture de l’e-mail de commande':'Ticket bien à plat, tout le texte visible'}</span>
  <input type="file" hidden accept="${inv?'application/pdf,image/*':'image/*'}" ${inv?'':'capture="environment"'} data-file="${kind}"></label>
 <p class="sec" id="impmsg" aria-live="polite">${st.syncEnabled()?'':'La lecture automatique arrivera quand la base partagée sera branchée. En attendant, utilisez le scan ou l’ajout à la main.'}</p>`}};

SC.imported=()=>{const its=ui.imported;return {nav:false,html:`
 ${Header('Produits détectés',{back:'stock',sub:'Vérifiez avant d’ajouter'})}
 ${its.length?`<div class="list">${its.map((x,i)=>`<div class="card" style="gap:8px"><div class="between"><input class="input" style="min-height:44px" value="${esc(x.name)}" data-imp="${i}" aria-label="Nom du produit">${Toggle(x.keep!==false,'Ajouter '+x.name,{'data-act':'impkeep','data-i':i})}</div><div class="between"><span class="caption">${esc(x.key?'→ '+L.ingName(x.key):'Produit non relié à une recette')}</span>${Stepper(x.qty??1,'imp:'+i,{unit:x.unit})}</div></div>`).join('')}</div>`:'<div class="empty">Aucun produit détecté.</div>'}
 ${Sticky(Button(`Ajouter ${pluralize(its.filter(x=>x.keep!==false).length,'produit')} au stock`,{'data-act':'impadd'}))}`}};

/* ============ Courses ============ */
SC.courses=()=>{const me=st.me(),ot=L.other();const mine=L.picksOf(me).length,theirs=L.picksOf(ot).length;const items=L.listItems();const left=items.filter(x=>!x.done).length;
 const status=st.setting('orderStatus:'+L.cycleId(),'draft');
 return {active:'courses',html:`
 ${TitleHeader('Courses','Cycle de commande en cours')}
 <h1 class="display">Préparons<br><span class="mute">les prochaines courses.</span></h1>
 <div class="stack">
  ${stepCard('1. Choisir 14 recettes',`${me} ${mine}/14 · ${ot} ${theirs}/14`,'book-open','ok',mine>=14,'pick')}
  ${stepCard('2. Vérifier le stock',st.setting('lastCheck',0)?'Fait le '+new Date(st.setting('lastCheck')).toLocaleDateString('fr-FR'):'Pas encore fait','fridge','hi',Date.now()-st.setting('lastCheck',0)<7*864e5,'stockcheck')}
  ${stepCard('3. Liste de courses',items.length?`${pluralize(left,'produit')} à acheter`:'Générée à partir de vos recettes','shopping-cart','al',items.length&&!left,'list')}
 </div>
 ${status==='ordered'?Banner('info','Commande La Fourche en route','Quand le colis arrive, validez ce qui est reçu.',{icon:'shopping-cart',action:Button('C’est arrivé',{size:'m','data-go':'arrived'})}):''}
 ${Button(items.length?'Voir la liste':'Créer la liste',{'data-act':'buildlist'})}
 ${Button('Nouveau cycle de courses',{style:'ghost','data-act':'newcycle'})}`}};
const stepCard=(t,s,ic,tone,done,go)=>`<button class="timecard t-${tone}" data-go="${go}"><span class="ill">${icon(ic,24)}</span><span class="grow"><b>${esc(t)}</b><span>${esc(s)}</span></span>${done?Chip('Fait',{state:'on',icon:'check'}):Chip('À faire')}</button>`;

SC.pick=()=>{const me=st.me(),ot=L.other();const sel=new Set(L.picksOf(me));const theirs=new Set(L.picksOf(ot));
 const C=L.courseCandidates();const since=L.picksAt(me);const q=(ui.q||'').trim();
 if(q)for(const k in C)C[k]=C[k].filter(r=>L.matches(r,q));const n=C.both.length+C[me].length+C[ot].length+C.sides.length;
 const tile=r=>RecipeTile(r,{on:sel.has(r.id),mk:true,flag:theirs.has(r.id)?'Aussi choisie par '+ot:(since&&Math.max(L.likedAt(r.id,me),L.likedAt(r.id,ot))>since?'Nouveau':null),'data-act':'pickr','data-id':r.id});
 const sec=(t,xs)=>xs.length?`${SectionHeader(t+' · '+xs.length)}<div class="grid2">${xs.map(tile).join('')}</div>`:'';
 return {nav:false,html:`
 ${Header('Choisis 14 recettes',{back:'courses',sub:`${sel.size} sur 14 · ${ot} ${theirs.size}/14`})}
 ${Progress(Math.min(sel.size,14)/14*100,'Recettes choisies')}
 <p class="sec">Seulement les recettes que l’un de vous aime, les dernières aimées en premier. La liste de courses se met à jour toute seule.</p>
 ${Search('Rechercher une recette…',ui.q,{'data-input':'q'})}
 <div id="results">${n?sec('Aimées par vous deux',C.both)+sec('Aimées par '+me,C[me])+sec('Aimées par '+ot,C[ot])+sec('Accompagnements, apéros & desserts',C.sides)
 :`<div class="empty">${icon(q?'search':'heart',40)}<p>${q?'Aucune recette aimée ne correspond.':'Aucune recette aimée pour l’instant.'}</p></div>`}</div>
 ${Button('Noter d’autres recettes dans Découvrir',{style:'ghost','data-go':'discover'})}
 ${Sticky(Button(sel.size>=14?'Valider mes 14 recettes':`Valider ${pluralize(sel.size,'recette')}`,{'data-act':'pickdone',disabled:!sel.size}))}`}};

SC.list=()=>{const shop=ui.tab.shop||'lf';const its=L.listItems(shop);const groups={};for(const x of its)(groups[x.aisle]??=[]).push(x);
 const n=s=>L.listItems(s).filter(x=>!x.done).length;
 return {nav:false,html:`
 ${Header('Liste de courses',{back:'courses',right:IconButton('plus','Ajouter un article',{'data-act':'additem'})})}
 ${Segmented([['lf',`La Fourche · ${n('lf')}`],['mag',`Magasin · ${n('mag')}`]],shop,{'data-act':'shop'})}
 ${shop==='lf'?Banner('info','Livraison sous 3 semaines environ','Le frais (légumes, œufs, tofu) est dans « Magasin », à acheter au fil des semaines.'):''}
 ${its.length?Object.entries(groups).map(([a,xs])=>`${SectionHeader(AISLES[a]?.n||'Autres')}<div class="list">${xs.sort((x,y)=>x.done-y.done).map(x=>TaskRow(`${x.name} · ${L.fmtQty(x.qty,x.unit)}`,x.for?.length?'pour '+x.for.slice(0,2).join(', '):'',x.done,{'data-act':'tick','data-id':x.id})).join('')}</div>`).join('')
 :`<div class="empty">${icon('shopping-cart',40)}<p>Rien à acheter ici.</p></div>`}
 ${shop==='lf'?Sticky(`<div class="btns"><a class="btn secondary" href="https://www.lafourche.fr" target="_blank" rel="noopener">La Fourche ↗</a>${Button('C’est commandé',{style:'accent','data-act':'ordered'})}</div>`):Sticky(Button('C’est acheté',{style:'accent','data-act':'bought'}))}`}};

SC.arrived=()=>{const its=L.listItems('lf').filter(x=>x.done);ui.arr=ui.arr||{};return {nav:false,html:`
 ${Header('C’est arrivé',{back:'courses',sub:'La Fourche'})}
 ${Banner('tip','Glissez la facture pour aller plus vite',null,{icon:'doc',action:Button('Facture',{size:'m','data-go':'import/invoice'})})}
 <p class="sec">Cochez ce qui est bien arrivé. Le reste repartira sur la prochaine liste.</p>
 <div class="list">${its.map(x=>TaskRow(`${x.name} · ${L.fmtQty(x.qty,x.unit)}`,'',ui.arr[x.id]!==false,{'data-act':'arrtick','data-id':x.id})).join('')||'<div class="empty">Aucun article commandé.</div>'}</div>
 ${Sticky(Button('Ajouter au stock',{'data-act':'arrdone'}))}`}};

/* ============ Profil & rappels ============ */
SC.profile=()=>{const por=st.setting('portions',[4,3,3,3,4,3,3]);const hh=st.household();const hidden=st.setting('hiddenSamples',[]).length>0;
 return {nav:false,html:`
 ${Header('Réglages',{back:'home'})}
 <div class="card"><div class="between"><div class="who">${Avatar(st.me()[0])}<div><div class="strong">${esc(st.me())}</div><div class="caption">Sur ce téléphone</div></div></div>${Button('Changer',{style:'secondary',size:'m','data-act':'switchme'})}</div></div>
 <div class="card"><h2>Portions par soir</h2><p class="caption">3 = deux dîners + la lunchbox de Flo. 4 = + le déjeuner de Jessie en télétravail.</p>
  ${[1,2,3,4,5,6,0].map(d=>`<div class="between"><span>${L.DAYS[d]}</span>${Stepper(por[d],'por:'+d,{label:'Portions '+L.DAYS[d]})}</div>`).join('')}</div>
 <div class="card"><h2>Partage</h2>${st.syncEnabled()?(hh.id?`<div class="between"><span><span class="syncdot ${st.online?'on':''}"></span> ${st.online?'Synchronisé':'Hors ligne'}</span><span class="label-s">Code : ${esc(hh.code)}</span></div><p class="caption">Donnez ce code à ${L.other()} pour rejoindre le foyer.</p>${Button('Partager le code',{style:'secondary',icon:'share','data-act':'sharecode'})}`:Button('Créer ou rejoindre le foyer',{style:'secondary','data-go':'household'})):'<p class="sec">Base partagée pas encore branchée : les données restent sur ce téléphone.</p>'}</div>
 <div class="card"><div class="between"><div><div class="strong">Masquer les recettes d’exemple</div><div class="caption">Quand vos vraies recettes seront là</div></div>${Toggle(hidden,'Masquer les recettes d’exemple',{'data-act':'hidesamples'})}</div></div>
 <div class="card"><h2>Données</h2>${Button('Exporter (sauvegarde)',{style:'secondary','data-act':'export'})}${Button('Tout effacer sur ce téléphone',{style:'ghost','data-act':'reset'})}</div>
 <div class="card"><h2>Application</h2><p class="caption">Une nouvelle recette ou un correctif n’apparaît pas ? Force la mise à jour (tes données ne sont pas touchées).</p>${Button('Mettre à jour l’app',{style:'secondary',icon:'arrow-path','data-act':'updateapp'})}</div>
 <p class="caption" style="text-align:center">Garde-manger · ${L.recipes().length} recettes</p>`}};

SC.notifs=()=>{const items=[];const pend=st.setting('pendingReview',null);
 if(pend)items.push(['heart','Donner ton avis sur le dernier repas','review']);
 for(const p of L.expiringSoon())items.push(['clock',`${p.name} : ${L.daysLeft(p)<=0?'à consommer aujourd’hui':'à consommer sous '+L.daysLeft(p)+' j'}`,'tonight/long']);
 if(Date.now()-st.setting('lastCheck',0)>6*864e5)items.push(['fridge','Point stock de la semaine','stockcheck']);
 const mine=L.picksOf(st.me()).length;if(mine<14)items.push(['shopping-cart',`Choisir tes recettes (${mine}/14)`,'pick']);
 if(L.picksOf(L.other()).length>=14)items.push(['check-circle',`${L.other()} a choisi ses 14 recettes`,'courses']);
 return {nav:false,html:`${Header('Rappels',{back:'home'})}
 ${items.length?`<div class="list">${items.map(([ic,t,g])=>`<button class="prow" data-go="${g}"><span class="thumb">${icon(ic,20)}</span><span class="grow body">${esc(t)}</span>${icon('chevron-right',20)}</button>`).join('')}</div>`:'<div class="empty">Rien pour l’instant.</div>'}`}};
