// Guarda o próprio app para abrir sem internet. Online sempre busca a versão nova.
const C='artemis-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{
 const html=await (await fetch('index.html',{cache:'reload'})).text();
 const nomes=['index.html',...[...html.matchAll(/<script src="([^":]+\.js)"/g)].map(m=>m[1])];
 await Promise.all(nomes.map(n=>c.add(n).catch(()=>{})))}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copia=r.clone();caches.open(C).then(c=>c.put(u.pathname,copia))}return r}).catch(async()=>await caches.match(u.pathname)||await caches.match('index.html')))});
