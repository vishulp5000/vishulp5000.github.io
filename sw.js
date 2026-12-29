const C='vishu-arc-v4';
const FILES=['/','/index.html','/news.html','/gym.html','/protein.html','/calc.html','/builder.html','/game.html','/about.html','/style.css','/app.js','/effects.js','/manifest.json','/images/vishu_arc.png','/images/aod_eyes.png','/images/vishu_badge.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(location.origin))return;
  e.respondWith(fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res;}).catch(()=>caches.match(e.request)));
});
