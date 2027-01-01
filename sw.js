/* Офлайн-кеш: сайт і дані — «показати збережене, оновити у фоні»; переглянуті фрагменти мапи й шрифти — з кешу */
const V='ces27-v1',EXT='ces27-ext';
const CORE=['./','index.html','data/sessions.json','data/parties.json','data/meta.json','data/uk.json','data/exhibitors.json','manifest.webmanifest','icon-192.png','vendor/leaflet.js','vendor/leaflet.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==EXT).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin){
  e.respondWith(caches.open(V).then(async c=>{
   const hit=await c.match(r,{ignoreSearch:true});
   const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
   if(hit){e.waitUntil(net);return hit}
   return net;
  }));
  return;
 }
 if(/^tile\.openstreetmap\.org$|^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  e.respondWith(caches.open(EXT).then(async c=>{
   const hit=await c.match(r);if(hit)return hit;
   const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;
  }));
 }
});
