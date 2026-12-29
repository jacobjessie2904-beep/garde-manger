import {RECIPES,ING,AISLES,fallbackPhoto} from './data.js';
import * as st from './store.js';

export const MEMBERS=['Jessie','Flo'];
export const other=()=>st.me()==='Flo'?'Jessie':'Flo';
export const RX={love:['Coup de cœur','heart',3],like:['J’aime','star',2],meh:['Bof','thumb-down',-1],no:['Pas pour nous','x',-10]};

export const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
const STOP=new Set(['de','d','du','des','la','le','les','l','a','au','aux','en','et','bio','frais','fraiche','fraiches']);
const GENERIC=new Set(['feuille','pousse','sauce','huile','graine','pate','lait','bouillon','fromage','vinaigre','sirop','pot','boite','champignon']);
const toks=t=>norm(t).replace(/[^a-z0-9 ]/g,' ').split(' ').filter(w=>w&&!STOP.has(w)).map(w=>w.replace(/(s|x)$/,''));
export function guessKey(name){const n=toks(name);if(!n.length)return null;const ns=new Set(n);let best=null,score=0;
  for(const [k,[label]] of Object.entries(ING)){const l=toks(label);let sc=0;
    if(l.length===n.length&&l.every(w=>ns.has(w)))sc=100;           // mêmes mots (pluriels compris)
    else if(l.every(w=>ns.has(w)))sc=50+l.length;                    // « Oignons rouges » → Oignon
    else if(n.every(w=>l.includes(w))&&n.join('').length>=4)sc=20-l.length; // « tofu » → Tofu ferme
    else if(l[0].length>=4&&!GENERIC.has(l[0])&&ns.has(l[0]))sc=10-l.length;  // « Tofu nature bio » → Tofu ferme (nom principal)
    if(sc>score){score=sc;best=k;}}
  return best;}
export const ingName=k=>ING[k]?.[0]||k;
export const ingAisle=k=>ING[k]?.[1]||'epicerie';
export const ingUnit=k=>ING[k]?.[2]||'';

export function recipes(){const mine=st.all('recipes').filter(r=>!r.draft);const ids=new Set(mine.map(r=>r.id));
  const hidden=new Set(st.setting('hiddenSamples',[]));
  return [...mine,...RECIPES.filter(r=>!ids.has(r.id)&&!hidden.has(r.id))].map(withPhoto);}
// Photo choisie par nous (prise ou importée depuis le téléphone), prioritaire sur la photo d'illustration.
const withPhoto=r=>{const p=st.setting('photo:'+r.id,null);const fb=fallbackPhoto(r);return {...r,photo:p||r.photo||fb,fb};};
export const recipe=id=>recipes().find(r=>r.id===id)||(st.get('recipes',id)&&withPhoto(st.get('recipes',id)));
// « Nos recettes » (la réserve) = recettes aimées par l'un de nous dans Découvrir, ou ajoutées par nous.
export const inReserve=r=>!r.sample&&!RECIPES.some(x=>x.id===r.id)||MEMBERS.some(m=>['like','love'].includes(reactionOf(r.id,m)));
export const reserve=()=>recipes().filter(inReserve);

/* Recherche : titre, cuisine, ingrédients ; tous les mots doivent correspondre (« tofu riz »). */
export function matches(r,q){const words=norm(q).split(' ').filter(Boolean);if(!words.length)return true;
  const hay=norm([r.title,r.cuisine,r.desc,...(r.ing||[]).map(i=>i[3]||ingName(i[0]))].join(' '));
  return words.every(w=>hay.includes(w)||hay.includes(w.replace(/(s|x)$/,'')));}

/* portions : dim → sam. 3 par défaut, 4 le jeudi et le dimanche */
export const DAYS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
export const portionsFor=(d=new Date().getDay())=>st.setting('portions',[4,3,3,3,4,3,3])[d];

/* ---------- stock ---------- */
export const products=()=>st.all('products').filter(p=>p.qty==null||Number(p.qty)>0);
// Nettoie les produits finis enregistrés avant cette règle (ou reçus de l'autre téléphone).
export function purgeEmpty(){for(const p of st.all('products'))if(p.qty!=null&&Number(p.qty)<=0)st.put('products',p,{silent:true});}
export const keyOf=p=>p.key||(p.place==='restes'?null:guessKey(p.name));
export function stockFor(key){return products().filter(p=>keyOf(p)===key&&p.place!=='restes'&&(p.qty??1)>0);}
export const daysLeft=p=>p.exp?Math.ceil((new Date(p.exp)-new Date().setHours(0,0,0,0))/864e5):null;
export const expiringSoon=()=>products().filter(p=>{const d=daysLeft(p);return d!==null&&d<=3&&(p.qty??1)>0}).sort((a,b)=>daysLeft(a)-daysLeft(b));
export const leftovers=()=>products().filter(p=>p.place==='restes'&&(p.qty??0)>0);
export function level(p){if((p.qty??1)<=0)return 'out';if(p.low||(p.min&&p.qty<=p.min))return 'low';return 'ok';}
const PL={boîte:'boîtes',pot:'pots',botte:'bottes',portion:'portions',gousse:'gousses'};
export const fmtQty=(q,u)=>{if(q==null)return '';const n=Math.round(q*10)/10;if(!u||u==='pc')return String(n);return `${n} ${n>1&&PL[u]?PL[u]:u}`;};

/* ---------- recettes × stock ---------- */
export function scaled(r,portions){const f=(portions||r.serves)/r.serves;return r.ing.map(([k,q,u,name])=>({key:k,name:name||ingName(k),qty:Math.round(q*f*10)/10,unit:u||ingUnit(k),aisle:ingAisle(k)}));}
export function availability(r,portions){
  const items=scaled(r,portions).map(i=>{const s=stockFor(i.key);const have=s.reduce((a,p)=>a+(p.unit===i.unit?(p.qty??0):Infinity),0);
    const status=!s.length?'missing':(have>=i.qty||have===Infinity)?'ok':'low';return {...i,status,stock:s};});
  const missing=items.filter(i=>i.status==='missing');
  return {items,missing,ok:items.length-missing.length,total:items.length};
}
const BUILTIN=new Map(RECIPES.map(r=>[r.id,r]));
// Avis : celui enregistré, sinon « J'aime » pour la personne qui a ajouté la recette.
export function reactionOf(id,who=st.me()){const x=st.get('reactions',id+':'+who);if(x)return x.v||null;
  const r=BUILTIN.get(id)||st.get('recipes',id);return r&&r.addedBy===who?'like':null;}
export function allReactions(){const out=[];for(const r of recipes())for(const m of MEMBERS){const v=reactionOf(r.id,m);if(v)out.push({recipe:r.id,who:m,v});}return out;}
export function setReaction(id,v,who=st.me()){st.put('reactions',{id:id+':'+who,recipe:id,who,v});}
export function lastCooked(id){return st.all('cooked').filter(c=>c.recipe===id).sort((a,b)=>b.at-a.at)[0];}

/* ---------- goûts du foyer ----------
   Profil construit à partir des avis des deux (coup de cœur 3, j'aime 2, bof −1, pas pour nous −3) :
   poids par cuisine et par ingrédient. Sert à classer les recettes et à briefer l'IA. */
const W={love:3,like:2,meh:-1,no:-3};
export function tasteProfile(){
  const cuisines={},ings={},liked=[],disliked=[];let n=0;
  for(const x of allReactions()){const r=recipe(x.recipe);if(!r||!W[x.v])continue;const w=W[x.v];n++;
    if(r.cuisine&&!r.side)cuisines[r.cuisine]=(cuisines[r.cuisine]||0)+w;
    for(const [k] of r.ing)ings[k]=(ings[k]||0)+w/r.ing.length*4;
    (w>0?liked:disliked).push(r.title);}
  const top=(o,f)=>Object.entries(o).filter(([,v])=>f(v)).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  return {n,cuisines,ings,liked:[...new Set(liked)],disliked:[...new Set(disliked)],
    lovedCuisines:top(cuisines,v=>v>0).slice(0,4).map(([c])=>c),
    lovedIngs:top(ings,v=>v>0).slice(0,8).map(([k])=>ingName(k)),
    avoidIngs:top(ings,v=>v<0).slice(0,6).map(([k])=>ingName(k))};
}
export function tasteScore(r,P=tasteProfile()){if(!P.n)return 0;let s=(P.cuisines[r.cuisine]||0);for(const [k] of r.ing)s+=(P.ings[k]||0)/2;return Math.max(-10,Math.min(10,s));}
export function why(r,P=tasteProfile()){const c=P.cuisines[r.cuisine]>0?r.cuisine.toLowerCase():null;
  const ii=r.ing.map(([k])=>k).filter(k=>(P.ings[k]||0)>0.5).sort((a,b)=>P.ings[b]-P.ings[a]).slice(0,2).map(ingName).map(x=>x.toLowerCase());
  if(!c&&!ii.length)return null;return 'Parce que vous aimez '+[c?'la cuisine '+c:null,ii.length?ii.join(' et '):null].filter(Boolean).join(', ');}

export function propose(time){
  const max=time==='long'?999:time==='mid'?30:15;
  const exp=new Set(expiringSoon().map(p=>p.key));
  const P=tasteProfile();const res=new Set(reserve().map(r=>r.id));
  // Pool : nos recettes + les recettes jamais notées qui ressemblent à ce qu'on aime (« nouvelle pour vous »)
  const pool=recipes().filter(r=>!r.side&&r.time<=max&&(res.has(r.id)||(!r.sample&&MEMBERS.every(m=>!reactionOf(r.id,m))&&tasteScore(r,P)>=2)));
  return pool.map(r=>{const a=availability(r,portionsFor());const fresh=!res.has(r.id);
    let s=-a.missing.length*8+tasteScore(r,P)*1.5-(fresh?4:0);
    for(const m of MEMBERS){const v=reactionOf(r.id,m);if(v)s+=RX[v][2]*2;}
    const usesExp=a.items.filter(i=>exp.has(i.key)).map(i=>i.name);s+=usesExp.length*6;
    const lc=lastCooked(r.id);if(lc){const d=(Date.now()-lc.at)/864e5;if(d<7)s-=12;else if(d<14)s-=5;}
    if(MEMBERS.some(m=>reactionOf(r.id,m)==='no'))s-=100;
    if(time==='long')s+=r.time>=30?3:0;
    return {r,a,score:s,usesExp,fresh,why:why(r,P)};}).sort((x,y)=>y.score-x.score);
}

/* Après cuisine : retirer les ingrédients du stock. */
export function consume(r,portions){
  const log=[];
  for(const i of scaled(r,portions)){let need=i.qty;
    for(const p of stockFor(i.key).sort((a,b)=>(daysLeft(a)??999)-(daysLeft(b)??999))){
      if(need<=0)break;
      if(p.unit===i.unit&&p.qty!=null){const take=Math.min(p.qty,need);need-=take;st.put('products',{...p,qty:Math.round((p.qty-take)*10)/10},{silent:true});log.push(`${i.name} −${fmtQty(take,i.unit)}`);}
      else {log.push(`${i.name} (à vérifier)`);need=0;}
    }}
  return log;
}

/* ---------- courses ---------- */
export const cycleId=()=>st.setting('cycle','c1');
const blocked=id=>MEMBERS.some(m=>reactionOf(id,m)==='no');
// Choix de la semaine : on ignore les recettes supprimées ou passées en « Pas pour nous » depuis.
export function picksOf(who){return (st.get('picks',cycleId()+':'+who)?.ids||[]).filter(id=>recipe(id)&&!blocked(id));}
export function setPicks(who,ids){st.put('picks',{id:cycleId()+':'+who,who,ids});}
export const picksAt=who=>st.get('picks',cycleId()+':'+who)?._at||0;
export const likedAt=(id,who)=>{const x=st.get('reactions',id+':'+who);return ['like','love'].includes(x?.v)?(x._at||0):(reactionOf(id,who)==='like'?(st.get('recipes',id)?._at||1):0);};
const lovePts=id=>MEMBERS.reduce((a,m)=>a+(RX[reactionOf(id,m)]?.[2]||0),0);
/* Recettes proposées pour les courses : celles que l'un de nous aime, les plus récemment aimées d'abord,
   en commençant par celles qu'on aime tous les deux. */
export function courseCandidates(){
  const out={both:[],[MEMBERS[0]]:[],[MEMBERS[1]]:[],sides:[]};
  for(const r of reserve()){if(blocked(r.id))continue;const by=MEMBERS.filter(m=>['like','love'].includes(reactionOf(r.id,m)));
    if(!by.length)continue;(r.side?out.sides:by.length>1?out.both:out[by[0]]).push(r);}
  const last=r=>Math.max(...MEMBERS.map(m=>likedAt(r.id,m)));
  for(const k in out)out[k].sort((a,b)=>last(b)-last(a)||lovePts(b.id)-lovePts(a.id));
  return out;}
const listSig=()=>JSON.stringify([...new Set(MEMBERS.flatMap(picksOf))].sort());
export function buildList(){
  const cyc=cycleId();const ids=[...new Set(MEMBERS.flatMap(picksOf))];const agg={};
  for(const id of ids){const r=recipe(id);if(!r)continue;for(const i of scaled(r,3)){const k=i.key+'|'+i.unit;(agg[k]??={...i,qty:0,for:[]});agg[k].qty+=i.qty;agg[k].for.push(r.title);}}
  const prev=Object.fromEntries(st.all('list').filter(x=>x.cycle===cyc&&x.auto).map(x=>[x.key+'|'+x.unit,x]));
  const keep=new Set();
  for(const [k,i] of Object.entries(agg)){
    const have=stockFor(i.key).reduce((a,p)=>a+(p.unit===i.unit?(p.qty??0):0),0);const raw=i.qty-have;
    // Quantité achetable : on arrondit au-dessus (pas de « 4,5 œufs » ni de « 0,5 aubergine »).
    const need=raw<=0?0:['g','ml'].includes(i.unit)?Math.ceil(raw/10)*10:['l','kg'].includes(i.unit)?Math.ceil(raw*10)/10:['cs','cc','pincée'].includes(i.unit)?Math.round(raw*10)/10:Math.ceil(raw-1e-9);
    if(need<=0)continue;const old=prev[k];const id=old?.id||(cyc+':'+k);keep.add(id);const fr=[...new Set(i.for)];
    if(old&&old.qty===need&&JSON.stringify(old.for)===JSON.stringify(fr))continue;
    st.put('list',{id,cycle:cyc,auto:true,key:i.key,name:i.name,qty:need,unit:i.unit,aisle:i.aisle,shop:'mag',for:fr,done:old?.done||false},{silent:true});
  }
  for(const x of Object.values(prev))if(!keep.has(x.id))st.put('list',{...x,_deleted:true},{silent:true});
  try{localStorage.setItem('gm-listsig:'+cyc,listSig());}catch(e){}
}
/* Si les choix de recettes ont changé (chez l'un ou l'autre, ou une recette n'est plus aimée), on remet la liste à jour. */
// La « signature » est gardée sur ce téléphone seulement : sinon deux téléphones pouvaient se renvoyer la liste en boucle.
export function syncList(){const cyc=cycleId();let built=null;try{built=localStorage.getItem('gm-listsig:'+cyc);}catch(e){}
  if(built===null&&!st.all('list').some(x=>x.cycle===cyc&&x.auto))return false;
  if(built===listSig())return false;buildList();return true;}
/* Même ingrédient plusieurs fois (recettes différentes, ajout à la main…) : une seule ligne, quantités additionnées,
   avec la liste des recettes concernées. Les unités compatibles sont converties (c. à café → c. à soupe, kg → g, l → ml). */
const CANON={cc:['cs',1/3],kg:['g',1000],l:['ml',1000]};
export function mergedList(){const out={};
  for(const x of listItems()){const k=x.key||('n:'+norm(x.name));const m=(out[k]??={key:x.key,name:x.name,aisle:x.aisle,ids:[],qty:{},for:[],done:true});
    m.ids.push(x.id);m.done=m.done&&!!x.done;for(const f of x.for||[])if(!m.for.includes(f))m.for.push(f);
    const u=x.unit||'pc';if(x.qty!=null)m.qty[u]=(m.qty[u]||0)+x.qty;}
  // on ne convertit que si deux unités compatibles se mélangent (sinon « 2 cc » reste « 2 cc »)
  for(const m of Object.values(out))for(const [u,[to,f]] of Object.entries(CANON))if(m.qty[u]!=null&&m.qty[to]!=null){m.qty[to]+=m.qty[u]*f;delete m.qty[u];}
  return Object.values(out).map(m=>({...m,label:Object.entries(m.qty).map(([u,q])=>u==='ml'&&q>=1000?fmtQty(q/1000,'l'):u==='g'&&q>=1000?fmtQty(Math.round(q/100)/10,'kg'):fmtQty(u==='cs'?Math.round(q*10)/10:q,u)).join(' + ')}));}
/* Ajout d'un article : s'il est déjà sur la liste (pas encore acheté), on augmente la quantité au lieu de créer un doublon. */
export function addToList(it){const ex=listItems().find(x=>!x.done&&!x.auto&&x.key&&x.key===it.key&&x.unit===it.unit);
  if(ex)return st.put('list',{...ex,qty:Math.round(((ex.qty||0)+(it.qty||0))*10)/10,for:[...new Set([...(ex.for||[]),...(it.for||[])])]},{silent:true});
  return st.put('list',{cycle:cycleId(),shop:'mag',done:false,...it},{silent:true});}
// Tout s'achète en magasin (plus de commande La Fourche) : le paramètre « shop » n'est plus utilisé.
export const listItems=()=>st.all('list').filter(x=>x.cycle===cycleId());

/* Ajouter des produits (achat, livraison, scan) au stock en fusionnant avec l'existant. */
export function addToStock({key,name,qty=1,unit,place,exp,ean,img,bio,nutri,nova,source}){
  key=key||guessKey(name);unit=unit||(key?ingUnit(key):'pc');place=place||(key?AISLES[ingAisle(key)]?.place:'placard')||'placard';
  const ex=products().find(p=>(ean&&p.ean===ean)||(key&&p.key===key&&p.unit===unit&&p.place===place));
  if(ex)return st.put('products',{...ex,qty:Math.round(((ex.qty??0)+(qty??1))*10)/10,exp:exp||ex.exp,low:false},{silent:true});
  return st.put('products',{key,name:name||ingName(key),qty,unit,place,exp,ean,img,bio,nutri,nova,source},{silent:true});
}

/* ---------- recette inventée par l'IA, à partir de nos goûts et du stock ---------- */
export function briefForAI(time){const P=tasteProfile();const max=time==='long'?60:time==='mid'?30:15;
  const stock=products().filter(p=>(p.qty??1)>0&&p.place!=='restes').sort((a,b)=>(daysLeft(a)??99)-(daysLeft(b)??99)).map(p=>`${p.name}${p.qty!=null?' ('+fmtQty(p.qty,p.unit)+')':''}${daysLeft(p)!==null&&daysLeft(p)<=3?' [à consommer vite]':''}`);
  return {maxMinutes:max,portions:portionsFor(),stock:stock.slice(0,60),liked:P.liked.slice(0,12),disliked:P.disliked.slice(0,8),lovedCuisines:P.lovedCuisines,lovedIngredients:P.lovedIngs,avoidIngredients:P.avoidIngs,
    recentlyCooked:st.all('cooked').sort((a,b)=>b.at-a.at).slice(0,5).map(c=>recipe(c.recipe)?.title).filter(Boolean),known:recipes().map(r=>r.title).slice(0,80)};}
export function fromImport(g,url){const r=fromAI(g);r.id='imp-'+Date.now().toString(36);r.draft=false;r.generated=false;r.source=url||null;
  r.side=!!g.side;r.adapted=!!g.adapted;r.addedBy=st.me();r.cuisine=g.cuisine||null;
  r.note=[g.author?'Recette de '+g.author+'.':null,g.note||null,'Importée automatiquement : vérifiez les quantités au premier essai.'].filter(Boolean).join(' ');return r;}
export function fromAI(g){const ing=(g.ingredients||[]).filter(i=>!/^(eau|sel|poivre|sel et poivre)$/i.test(norm(i.name))).map(i=>{const key=guessKey(i.name);const u=i.unit||(key?ingUnit(key):'pc');
    return key&&ING[key][2]===u?[key,Number(i.qty)||1]:[key||('x_'+norm(i.name).replace(/\W+/g,'_')),Number(i.qty)||1,u,key?undefined:i.name];});
  return {id:'gen-'+Date.now().toString(36),title:g.title,time:Number(g.minutes)||30,cuisine:g.cuisine||null,serves:Number(g.portions)||portionsFor(),desc:g.description||'',
    generated:true,draft:true,photo:null,note:'Recette inventée par l’IA à partir de vos goûts et de votre stock : quantités et temps à vérifier en cuisinant.',
    ing,steps:(g.steps||[]).map(x=>({t:x.text,timer:Math.round(Number(x.seconds)||0)||undefined}))};}
