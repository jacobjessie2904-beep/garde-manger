// Service worker : l'app s'ouvre même sans réseau (fichiers de l'app en cache, données en local).
const V='gm-v13';
const CORE=['./','./index.html','./css/tokens.css','./css/app.css','./js/app.js','./js/store.js','./js/logic.js','./js/screens.js','./js/ui.js','./js/icons.js','./js/data.js','./js/config.js','./js/catalog.js','./manifest.webmanifest','./icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  // fichiers de l'app : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return;}
  // photos et polices : cache d'abord
  if(/images\.unsplash\.com|fonts\.(googleapis|gstatic)\.com|esm\.sh|cdn\.jsdelivr\.net/.test(u.host)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(e.request,c));return res;})));}
});
