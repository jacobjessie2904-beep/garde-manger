import {RECIPES,ING,AISLES} from './data.js';
import * as st from './store.js';

export const MEMBERS=['Jessie','Flo'];
export const other=()=>st.me()==='Flo'?'Jessie':'Flo';
export const RX={love:['Coup de cœur','heart',3],like:['J’aime','star',2],meh:['Bof','thumb-down',-1],no:['Pas pour nous','x',-10]};

export const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
export function guessKey(name){const n=norm(name);let best=null;
  for(const [k,[label]] of Object.entries(ING)){const l=norm(label);const base=l.split(' ')[0];
    if(n===l||n.includes(l)||l.includes(n)||(base.length>3&&n.includes(base.replace(/s$/,''))))if(!best||l.length>norm(ING[best][0]).length)best=k;}
  return best;}
export const ingName=k=>ING[k]?.[0]||k;
export const ingAisle=k=>ING[k]?.[1]||'epicerie';
export const ingUnit=k=>ING[k]?.[2]||'';

export function recipes(){const mine=st.all('recipes');const ids=new Set(mine.map(r=>r.id));
  const hidden=new Set(st.setting('hiddenSamples',[]));
  return [...mine,...RECIPES.filter(r=>!ids.has(r.id)&&!hidden.has(r.id))];}
export const recipe=id=>recipes().find(r=>r.id===id);
// « Nos recettes » (la réserve) = recettes aimées par l'un de nous dans Découvrir, ou ajoutées par nous.
export const inReserve=r=>!r.sample&&!RECIPES.some(x=>x.id===r.id)||MEMBERS.some(m=>['like','love'].includes(reactionOf(r.id,m)));
export const reserve=()=>recipes().filter(inReserve);

/* portions : dim → sam. 3 par défaut, 4 le jeudi et le dimanche */
export const DAYS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
export const portionsFor=(d=new Date().getDay())=>st.setting('portions',[4,3,3,3,4,3,3])[d];

/* ---------- stock ---------- */
export const products=()=>st.all('products');
export function stockFor(key){return products().filter(p=>p.key===key&&p.place!=='restes'&&(p.qty??1)>0);}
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
export function reactionOf(id,who=st.me()){return st.get('reactions',id+':'+who)?.v||null}
export function setReaction(id,v,who=st.me()){st.put('reactions',{id:id+':'+who,recipe:id,who,v});}
export function lastCooked(id){return st.all('cooked').filter(c=>c.recipe===id).sort((a,b)=>b.at-a.at)[0];}

export function propose(time){
  const max=time==='long'?999:time==='mid'?30:15;
  const exp=new Set(expiringSoon().map(p=>p.key));
  return reserve().filter(r=>r.time<=max&&!r.side).map(r=>{const a=availability(r,portionsFor());
    let s=-a.missing.length*8;
    for(const m of MEMBERS){const v=reactionOf(r.id,m);if(v)s+=RX[v][2]*2;}
    const usesExp=a.items.filter(i=>exp.has(i.key)).map(i=>i.name);s+=usesExp.length*6;
    const lc=lastCooked(r.id);if(lc){const d=(Date.now()-lc.at)/864e5;if(d<7)s-=12;else if(d<14)s-=5;}
    if(MEMBERS.some(m=>reactionOf(r.id,m)==='no'))s-=100;
    if(time==='long')s+=r.time>=30?3:0;
    return {r,a,score:s,usesExp};}).sort((x,y)=>y.score-x.score);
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
export function picksOf(who){return st.get('picks',cycleId()+':'+who)?.ids||[];}
export function setPicks(who,ids){st.put('picks',{id:cycleId()+':'+who,who,ids});}
export function buildList(){
  const cyc=cycleId();const ids=[...new Set(MEMBERS.flatMap(picksOf))];const agg={};
  for(const id of ids){const r=recipe(id);if(!r)continue;for(const i of scaled(r,3)){const k=i.key+'|'+i.unit;(agg[k]??={...i,qty:0,for:[]});agg[k].qty+=i.qty;agg[k].for.push(r.title);}}
  const prev=Object.fromEntries(st.all('list').filter(x=>x.cycle===cyc).map(x=>[x.key+'|'+x.unit,x]));
  for(const x of Object.values(prev))if(x.auto)st.del('list',x.id);
  for(const [k,i] of Object.entries(agg)){
    const have=stockFor(i.key).reduce((a,p)=>a+(p.unit===i.unit?(p.qty??0):0),0);const need=Math.round((i.qty-have)*10)/10;
    if(need<=0)continue;const old=prev[k];
    st.put('list',{id:old?.id,cycle:cyc,auto:true,key:i.key,name:i.name,qty:need,unit:i.unit,aisle:i.aisle,shop:AISLES[i.aisle]?.shop||'lf',for:[...new Set(i.for)],done:old?.done||false},{silent:true});
  }
}
export const listItems=(shop)=>st.all('list').filter(x=>x.cycle===cycleId()&&(!shop||x.shop===shop));

/* Ajouter des produits (achat, livraison, scan) au stock en fusionnant avec l'existant. */
export function addToStock({key,name,qty=1,unit,place,exp,ean,img,bio,nutri,nova,source}){
  key=key||guessKey(name);unit=unit||(key?ingUnit(key):'pc');place=place||(key?AISLES[ingAisle(key)]?.place:'placard')||'placard';
  const ex=products().find(p=>(ean&&p.ean===ean)||(key&&p.key===key&&p.unit===unit&&p.place===place));
  if(ex)return st.put('products',{...ex,qty:Math.round(((ex.qty??0)+(qty??1))*10)/10,exp:exp||ex.exp,low:false},{silent:true});
  return st.put('products',{key,name:name||ingName(key),qty,unit,place,exp,ean,img,bio,nutri,nova,source},{silent:true});
}
