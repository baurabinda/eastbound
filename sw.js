const prefix='eastbound-27-'+self.registration.scope+'-',version=prefix+'03';
const files=['./','index.html','style.css','app.js','config.js','trip.js','share.js','app.webmanifest','icon.svg',...[0,1,2,3].map(i=>'art/'+i+'.webp')];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(s=>new Request(s,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(version).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))});
