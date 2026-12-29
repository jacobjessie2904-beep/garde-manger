// Stockage local d'abord (localStorage), synchronisé avec Supabase quand il est configuré.
// Modèle : des « collections » d'objets {id,...}. Chaque écriture = upsert d'une entrée (kind,id,data).
import {CONFIG} from './config.js';

const KEY='gm-v1';
const KINDS=['products','reactions','cooked','list','picks','recipes','settings','events'];
const blank=()=>({me:null,household:null,code:null,data:Object.fromEntries(KINDS.map(k=>[k,{}])),queue:[]});
let db=blank();
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)db={...blank(),...s,data:{...blank().data,...s.data}};}catch(e){}
const listeners=new Set();
export const onChange=fn=>listeners.add(fn);
// Un seul rafraîchissement d'écran par salve de modifications (sync, liste de courses…).
let emitT=null;
const emit=()=>{if(emitT)return;emitT=setTimeout(()=>{emitT=null;listeners.forEach(f=>{try{f()}catch(e){console.error(e)}});},16);};
// Sauvegarde locale regroupée : écrire tout le stockage à chaque modification ralentissait l'app.
let persistT=null;
const persistNow=()=>{clearTimeout(persistT);persistT=null;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){console.warn('stockage plein',e)}};
const persist=()=>{if(!persistT)persistT=setTimeout(persistNow,400);};
window.addEventListener('pagehide',persistNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)persistNow();});

export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const me=()=>db.me;
export const setMe=n=>{db.me=n;persistNow();emit();};
export const household=()=>({id:db.household,code:db.code});
export const all=kind=>Object.values(db.data[kind]||{}).filter(x=>!x._deleted);
export const get=(kind,id)=>{const x=db.data[kind]?.[id];return x&&!x._deleted?x:null};
export function put(kind,obj,{silent}={}){
  if(!obj.id)obj.id=uid();
  // Produit fini (quantité 0) : on le retire du stock au lieu de le garder « épuisé ».
  if(kind==='products'&&obj.qty!=null&&Number(obj.qty)<=0)obj={...obj,_deleted:true};
  const row={...obj,_at:Date.now(),_by:db.me};
  db.data[kind][obj.id]=row;db.queue.push([kind,obj.id]);persist();flush();if(!silent)emit();return row;
}
export function del(kind,id){const x=db.data[kind][id];if(!x)return;put(kind,{...x,_deleted:true});}
export function setting(k,def){return db.data.settings[k]?.v??def}
export function setSetting(k,v){put('settings',{id:k,v});}
export function resetAll(){db=blank();persist();emit();}
export function exportJSON(){return JSON.stringify(db.data,null,1)}

/* ---------------- Supabase ---------------- */
let sb=null,channel=null;export let online=false;
export const syncEnabled=()=>!!(CONFIG.supabaseUrl&&CONFIG.supabaseAnonKey);
async function client(){
  if(sb)return sb;
  const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');
  sb=createClient(CONFIG.supabaseUrl,CONFIG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true}});
  const {data:{session}}=await sb.auth.getSession();
  if(!session){const {error}=await sb.auth.signInAnonymously();if(error)throw error;}
  return sb;
}
export async function createHousehold(name){
  const c=await client();const {data,error}=await c.rpc('create_household',{p_name:name});if(error)throw error;
  db.household=data.id;db.code=data.join_code;persist();await pull();subscribe();return data;
}
export async function joinHousehold(code){
  const c=await client();const {data,error}=await c.rpc('join_household',{p_code:code.trim().toUpperCase()});if(error)throw error;
  db.household=data.id;db.code=data.join_code;persist();await pull();subscribe();return data;
}
async function pull(){
  if(!db.household)return;const c=await client();
  const {data,error}=await c.from('entries').select('kind,id,data,updated_at').eq('household',db.household);
  if(error)throw error;
  for(const r of data){if(!db.data[r.kind])db.data[r.kind]={};const loc=db.data[r.kind][r.id];
    if(!loc||(r.data._at||0)>=(loc._at||0))db.data[r.kind][r.id]=r.data;}
  persist();online=true;emit();await flush(true);
}
let flushing=false;
async function flush(force){
  if(!syncEnabled()||!db.household||flushing||!db.queue.length)return;
  flushing=true;
  let sent=0;
  try{const c=await client();const seen=new Set();const rows=[];sent=db.queue.length;
    for(const [k,id] of db.queue.slice(0,sent)){const key=k+'/'+id;if(seen.has(key))continue;seen.add(key);rows.push({household:db.household,kind:k,id,data:db.data[k][id]});}
    const {error}=await c.from('entries').upsert(rows,{onConflict:'household,kind,id'});
    if(error)throw error;db.queue=db.queue.slice(sent);persist();online=true;
  }catch(e){online=false;sent=0;console.warn('sync',e);}finally{flushing=false;}
  // Des modifications faites pendant l'envoi : on les envoie à leur tour (elles étaient perdues avant).
  if(sent&&db.queue.length)setTimeout(()=>flush(),50);
}
function subscribe(){
  if(channel||!sb)return;
  channel=sb.channel('hh-'+db.household).on('postgres_changes',{event:'*',schema:'public',table:'entries',filter:'household=eq.'+db.household},p=>{
    const r=p.new;if(!r||!r.kind)return;const loc=db.data[r.kind]?.[r.id];
    if(!loc||(r.data._at||0)>(loc._at||0)){db.data[r.kind]=db.data[r.kind]||{};db.data[r.kind][r.id]=r.data;persist();emit();}
  }).subscribe();
}
export async function startSync(){
  if(!syncEnabled()||!db.household)return;
  try{await pull();subscribe();}catch(e){online=false;console.warn(e);}
}
window.addEventListener('online',()=>flush());
let lastPull=0;document.addEventListener('visibilitychange',()=>{if(!document.hidden&&syncEnabled()&&db.household&&Date.now()-lastPull>120000){lastPull=Date.now();pull().catch(()=>{});}else if(!document.hidden)flush();});

/* Analyse ticket / facture via la fonction Supabase « parse-receipt » (clé IA côté serveur). */
export async function parseReceipt(file,kind){
  if(!syncEnabled())throw new Error('Lecture automatique indisponible : Supabase n’est pas encore configuré.');
  const c=await client();
  const b64=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(file);});
  const {data,error}=await c.functions.invoke('parse-receipt',{body:{file:b64,mime:file.type||'image/jpeg',kind}});
  if(error)throw error;return data.items||[];
}

/* Recette inventée : fonction Supabase « suggest-recipe » (clé IA côté serveur). */
export async function suggestRecipe(brief){
  if(!syncEnabled())throw new Error('La base partagée n’est pas branchée.');
  const c=await client();const {data,error}=await c.functions.invoke('suggest-recipe',{body:brief});
  if(error){let m=error.message;try{const j=await error.context.json();m=j.error||m;}catch(e){}throw new Error(m);}
  return data.recipe;
}

/* Import d'une recette (lien, texte, captures) : fonction Supabase « import-recipe ». */
export async function importRecipe(payload){
  if(!syncEnabled())throw new Error('La base partagée n’est pas branchée.');
  const c=await client();const {data,error}=await c.functions.invoke('import-recipe',{body:payload});
  if(error){let m=error.message;try{const j=await error.context.json();m=j.error||m;}catch(e){}throw new Error(m);}
  return data;
}
