// Construit js/catalog.js à partir de tools/catalog/*.mjs (recettes trouvées sur internet, étapes réécrites).
// Relie chaque ingrédient à une clé du stock (ING) ; les ingrédients inconnus sont ajoutés dans CATALOG_ING.
import {ING} from '../js/data.js';
import fs from 'node:fs';
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
const STOP=new Set(['de','d','du','des','la','le','les','l','a','au','aux','en','et','bio','frais','fraiche','fraiches']);
const GENERIC=new Set(['feuille','pousse','sauce','huile','graine','pate','lait','bouillon','fromage','vinaigre','sirop','pot','boite','champignon']);
const toks=t=>norm(t).replace(/[^a-z0-9 ]/g,' ').split(' ').filter(w=>w&&!STOP.has(w)).map(w=>w.replace(/(s|x)$/,''));
const ALL={...ING};
function guess(name){const n=toks(name);const ns=new Set(n);let best=null,score=0;
  for(const [k,[label]] of Object.entries(ALL)){const l=toks(label);let sc=0;
    if(l.length===n.length&&l.every(w=>ns.has(w)))sc=100;else if(l.every(w=>ns.has(w)))sc=50+l.length;
    else if(n.every(w=>l.includes(w))&&n.join('').length>=4)sc=20-l.length;else if(l[0].length>=4&&!GENERIC.has(l[0])&&ns.has(l[0]))sc=10-l.length;
    if(sc>score){score=sc;best=k;}}return best;}
const NEW={};
const files=fs.readdirSync(new URL('./catalog/',import.meta.url)).filter(f=>f.endsWith('.mjs')).sort();
const out=[];
for(const f of files){const {default:list,ingredients={},addedBy}=await import('./catalog/'+f);
  for(const [k,v] of Object.entries(ingredients)){ALL[k]=v;NEW[k]=v;}
  for(const r of list){
    const ing=r.ing.map(([name,q,u])=>{let k=name.startsWith('=')?name.slice(1):guess(name);
      if(!k){throw new Error(`${f} ${r.id} : ingrédient inconnu « ${name} » — ajoutez-le dans ingredients`);}
      return u&&ALL[k][2]!==u?[k,q,u]:[k,q];});
    out.push({id:r.id,title:r.title,photo:r.photo||null,side:r.side||undefined,addedBy:r.addedBy||addedBy||undefined,adapted:r.adapted||undefined,time:r.time,cuisine:r.cuisine,serves:r.serves,source:r.src,desc:r.desc,note:r.note,
      ing,steps:r.steps.map(([t,timer])=>timer?{t,timer}:{t})});}}
const js=`// GÉNÉRÉ par tools/build-catalog.mjs — ne pas modifier à la main.\n// Recettes trouvées sur internet : ingrédients d'après la source, étapes réécrites, lien dans « source ».\nexport const CATALOG_ING=${JSON.stringify(NEW)};\nexport const CATALOG=${JSON.stringify(out)};\n`;
fs.writeFileSync(new URL('../js/catalog.js',import.meta.url),js);
console.log(out.length,'recettes ;',Object.keys(NEW).length,'nouveaux ingrédients');

// Vérifie qu'aucune recette n'est publiée sans photo.
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,[new URL('./check-photos.mjs',import.meta.url).pathname],{stdio:'inherit'});
