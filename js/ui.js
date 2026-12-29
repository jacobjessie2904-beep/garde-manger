// Composants : miroir des composants Figma (page Design system).
import {icon} from './icons.js';
import {RX,fmtQty,level,daysLeft} from './logic.js';
export {icon};
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attrs=o=>Object.entries(o||{}).filter(([,v])=>v!==undefined&&v!==false).map(([k,v])=>v===true?k:`${k}="${esc(v)}"`).join(' ');

export const Button=(label,{style='',size='',icon:ic,...a}={})=>`<button class="btn ${style} ${size}" ${attrs(a)}>${ic?icon(ic,20):''}${esc(label)}</button>`;
export const IconButton=(ic,label,{style='',dot,size='',...a}={})=>`<button class="ibtn ${style} ${size}" aria-label="${esc(label)}" ${attrs(a)}>${icon(ic,size==='s40'?20:24)}${dot?'<span class="dot"></span>':''}</button>`;
export const Chip=(label,{state='',icon:ic,as='span',...a}={})=>`<${as} class="chip ${state}" ${attrs(a)}>${ic?icon(ic,16):''}${esc(label)}</${as}>`;
export const Choice=(label,on,a={})=>`<button class="choice ${on?'on':''}" aria-pressed="${!!on}" ${attrs(a)}>${esc(label)}</button>`;
export const Segmented=(items,cur,a={})=>`<div class="seg" role="tablist">${items.map(([v,l])=>`<button role="tab" aria-selected="${v===cur}" class="${v===cur?'on':''}" ${attrs({...a,'data-v':v})}>${esc(l)}</button>`).join('')}</div>`;
export const Stepper=(val,key,{label='Quantité',unit=''}={})=>`<span class="stepper" role="group" aria-label="${esc(label)}"><button aria-label="Moins" data-stp="${esc(key)}" data-d="-1">${icon('minus',18)}</button><b>${esc(fmtQty(val,unit)||'0')}</b><button aria-label="Plus" data-stp="${esc(key)}" data-d="1">${icon('plus',18)}</button></span>`;
export const Toggle=(on,label,a={})=>`<button class="toggle" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" ${attrs(a)}></button>`;
export const Avatar=(initial,a={})=>`<button class="avatar" ${attrs(a)}>${esc(initial)}</button>`;
export const Search=(ph,val='',a={})=>`<label class="search">${icon('search',20)}<span class="sr">${esc(ph)}</span><input type="search" placeholder="${esc(ph)}" value="${esc(val)}" ${attrs(a)}></label>`;
export const Progress=(pct,label)=>`<div class="progress" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label||'Progression')}"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div>`;
export const SectionHeader=(title,action,a={})=>`<div class="sh"><h2>${esc(title)}</h2>${action?`<button class="link" ${attrs(a)}>${esc(action)}</button>`:''}</div>`;
export const Banner=(type,title,text,{icon:ic,action,...a}={})=>{const i=ic||({warn:'warn',tip:'sparkles'}[type]||'info');return `<div class="banner ${type}" ${attrs(a)}>${icon(i,20)}<div class="grow"><b>${esc(title)}</b>${text?`<span>${esc(text)}</span>`:''}</div>${action||''}</div>`};
export const TimeCard=(title,sub,tone,ic,a={})=>`<button class="timecard t-${tone}" ${attrs(a)}><span class="ill">${icon(ic,24)}</span><span class="grow"><b>${esc(title)}</b><span>${esc(sub)}</span></span>${icon('chevron-right',20)}</button>`;
export const Reactions=(cur,a={})=>`<div class="reactions" role="group" aria-label="Ton avis">${['no','meh','like','love'].map(k=>`<button class="reaction r-${k} ${cur===k?'on':''}" aria-pressed="${cur===k}" ${attrs({...a,'data-rx':k})}><i>${icon(RX[k][1],28,cur===k)}</i>${RX[k][0]}</button>`).join('')}</div>`;
export const StatTile=(val,label,ic,{tone='',...a}={})=>`<button class="stat" ${attrs(a)}><span class="pastille ${tone}">${icon(ic,18)}</span><b>${esc(val)}</b><span class="caption">${esc(label)}</span></button>`;
// Deux couches : si la photo ne se charge pas, la photo de secours (fb) apparaît dessous.
export const Photo=(src,cls='',alt='',sty='',fb='')=>src?`<div class="photo ${cls}" role="img" aria-label="${esc(alt)}" style="${sty}background-image:url('${esc(src)}')${fb&&fb!==src?`,url('${esc(fb)}')`:''}"></div>`:`<div class="photo ph ${cls}" style="${sty}" aria-hidden="true">${icon('pot',32)}</div>`;
export const Metas=items=>`<div class="metas">${items.filter(Boolean).map(([ic,t])=>`<span>${icon(ic,16)}${esc(t)}</span>`).join('')}</div>`;
export const RecipeCard=(r,{badge,metas,...a}={})=>`<button class="rcard" ${attrs(a)}>${Photo(r.photo,'',r.title,'',r.fb)}${badge?`<span class="badge">${esc(badge)}</span>`:''}<div class="bd"><h1>${esc(r.title)}</h1>${Metas(metas||[['clock',r.time+' min']])}</div></button>`;
export const RecipeTile=(r,{on,mk,flag,metas,...a}={})=>`<button class="tile ${on?'on':''}" aria-pressed="${on===undefined?undefined:!!on}" ${attrs(a)}>${Photo(r.photo,'',r.title,'',r.fb)}${mk?`<span class="mk">${icon(on?'check':'plus',16)}</span>`:''}${flag?`<span class="flag">${esc(flag)}</span>`:''}<b>${esc(r.title)}</b>${Metas(metas||[['clock',r.time+' min']])}</button>`;
export const RecipeRow=(r,sub,a={})=>`<button class="rrow" ${attrs(a)}>${Photo(r.photo,'',r.title,'',r.fb)}<span class="grow"><b>${esc(r.title)}</b><span class="caption">${esc(sub)}</span></span>${icon('chevron-right',20)}</button>`;
export const ProductRow=(p,a={},right)=>{const lv=level(p);const d=daysLeft(p);
  const q=lv==='out'?'Épuisé':lv==='low'?'Reste peu':fmtQty(p.qty,p.unit)||'En stock';
  const sub=[d!==null?(d<0?'Périmé':d===0?'À consommer aujourd’hui':d===1?'À consommer demain':`À consommer sous ${d} j`):null,p.bio?'Bio':null,p.nutri?'Nutri-Score '+p.nutri.toUpperCase():null].filter(Boolean).join(' · ');
  return `<button class="prow" ${attrs(a)}><span class="thumb">${p.img?`<img src="${esc(p.img)}" alt="">`:icon('leaf',20)}</span><span class="grow"><b>${esc(p.name)}</b>${sub?`<span class="caption">${esc(sub)}</span>`:''}</span>${right??`<span class="qty ${lv==='ok'?'':lv}">${esc(q)}</span>`}</button>`};
export const TaskRow=(label,note,on,a={},tags=[])=>`<button class="task ${on?'on':''}" role="checkbox" aria-checked="${!!on}" ${attrs(a)}><span class="box">${on?icon('check',16):''}</span><span class="t">${esc(label)}${note?`<span class="caption" style="display:block;text-decoration:none">${esc(note)}</span>`:''}${tags.length?`<span class="tags">${tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</span>`:''}</span></button>`;
export const TabBar=active=>`<nav class="tabbar" aria-label="Navigation principale">${[['home','Accueil','home'],['recipes','Recettes','book-open'],['stock','Stock','fridge'],['courses','Courses','shopping-cart']].map(([r,l,ic])=>`<button class="tab ${active===r?'on':''}" data-go="${r}" ${active===r?'aria-current="page"':''}><span class="pill">${icon(ic,22,active===r)}</span>${l}</button>`).join('')}</nav>`;
export const Header=(title,{back='back',right='',sub}={})=>`<header class="header">${back?IconButton('arrow-left','Retour',{'data-go':back}):'<span style="width:48px"></span>'}<div class="center"><div class="label-s">${esc(title)}</div>${sub?`<div class="caption">${esc(sub)}</div>`:''}</div>${right||'<span style="width:48px"></span>'}</header>`;
export const TitleHeader=(title,sub,right='')=>`<header class="header"><div><div class="caption">${esc(sub||'')}</div><h1>${esc(title)}</h1></div>${right}</header>`;
export const Sticky=html=>`<div class="sticky">${html}</div>`;
