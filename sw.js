/* Farbcode: Offline-Speicher.
   Die App startet immer sofort aus dem Speicher (auch ohne Internet) und prüft im Hintergrund,
   ob es neue Dateien gibt. Neue Dateien erscheinen beim nächsten Öffnen. */
const V='farbcode-v7-webapp-clean',FILES=['./','./index.html','./styles.css','./manifest.json','./js/codec.js','./js/image-reader.js','./js/app.js','./js/barcode.js','./js/reader.js','./js/camera.js','./js/printing.js','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(f,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(r,{ignoreSearch:true});
const net=fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache'}).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
e.waitUntil(net);
const response=hit||(await net);
if(response)return response;
// Nur Seitenaufrufe dürfen auf die gespeicherte Startseite zurückfallen.
// Fehlende Skripte oder Stylesheets erhalten eine echte Fehlantwort statt HTML.
if(r.mode==='navigate')return (await c.match('./index.html'))||new Response('Offline-Startseite nicht verfügbar.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
return new Response('Benötigte App-Datei fehlt oder ist nicht erreichbar: '+new URL(r.url).pathname,{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
})())});
