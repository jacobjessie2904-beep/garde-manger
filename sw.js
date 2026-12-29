// Service worker : l'app s'ouvre même sans réseau (fichiers de l'app en cache, données en local).
const V='gm-v31';
const CORE=['./','./index.html','./css/tokens.css','./css/app.css','./js/app.js','./js/store.js','./js/logic.js','./js/screens.js','./js/ui.js','./js/icons.js','./js/data.js','./js/config.js','./js/catalog.js','./manifest.webmanifest','./icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))));self.clients.claim();});
// Partage Android (« Partager → Garde-manger ») : on garde le contenu partagé puis on ouvre l'écran d'import.
self.addEventListener('fetch',e=>{const u0=new URL(e.request.url);
  if(e.request.method==='POST'&&u0.origin===location.origin&&u0.pathname.endsWith('/share')){e.respondWith((async()=>{
    const f=await e.request.formData();const c=await caches.open('gm-share');
    const imgs=f.getAll('images').filter(x=>x&&x.size);
    await c.put('./__shared.json',new Response(JSON.stringify({title:f.get('title')||'',text:f.get('text')||'',url:f.get('url')||'',images:imgs.length,at:Date.now()})));
    for(let i=0;i<6;i++)await c.delete('./__shared-'+i);
    for(let i=0;i<imgs.length&&i<6;i++)await c.put('./__shared-'+i,new Response(imgs[i],{headers:{'Content-Type':imgs[i].type||'image/jpeg'}}));
    return Response.redirect('./#/shared',303);})());return;}
});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  // fichiers de l'app : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  // cache:'no-cache' : on revérifie auprès du serveur à chaque fois (sinon le navigateur gardait l'ancienne version ~10 min)
  if(u.origin===location.origin){e.respondWith(fetch(u.href,{cache:'no-cache',credentials:'same-origin'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return;}
  // photos et polices : cache d'abord
  if(/images\.unsplash\.com|fonts\.(googleapis|gstatic)\.com|esm\.sh|cdn\.jsdelivr\.net/.test(u.host)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(e.request,c));return res;})));}
});
