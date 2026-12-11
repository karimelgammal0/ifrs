const V='dipifr-v74',P='dipifr-pdf',F=['./','./index.html','./manifest.json','./kitar.js','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==P&&x!=='dipifr-meta').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
if(u.origin===location.origin&&u.pathname.includes('/pdf/')){e.respondWith(caches.open(P).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
e.respondWith(fetch(e.request).then(r=>{if(r.ok&&u.origin===location.origin){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))))});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
self.addEventListener('periodicsync',e=>{if(e.tag!=='daily-reminder')return;e.waitUntil((async()=>{
const c=await caches.open('dipifr-meta'),m=await c.match('rem.json');if(!m)return;const cfg=await m.json();if(!cfg.on)return;
const now=new Date(),day=Math.floor((Date.now()-now.getTimezoneOffset()*6e4)/864e5),[h,mi]=cfg.t.split(':').map(Number);
if(cfg.last===day||cfg.shown===day||now.getHours()*60+now.getMinutes()<h*60+mi)return;
await self.registration.showNotification('Dip IFRS ⏰',{body:'لسه ما ذاكرتش النهارده. ولو 10 دقايق!',icon:'icons/icon-192.png',tag:'daily'});
cfg.shown=day;await c.put('rem.json',new Response(JSON.stringify(cfg)))})())});
