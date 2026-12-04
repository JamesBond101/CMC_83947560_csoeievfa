/* Farbcode: Offline-Speicher.
   Die App startet immer sofort aus dem Speicher (auch ohne Internet) und prüft im Hintergrund,
   ob es neue Dateien gibt. Neue Dateien erscheinen beim nächsten Öffnen. */
const V='farbcode-v2',FILES=['./','./index.html','./manifest.json','./zugang.js','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(f,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(r,{ignoreSearch:true});
const net=fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache'}).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
e.waitUntil(net);return hit||(await net)||(await c.match('./index.html'))})())});
