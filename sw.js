const CACHE='pikachu-hunter-app-v10';
const FILES=['./','./index.html','./album.html','./styles.css','./app.js','./manifest.json','./icon.svg','./pikachu-feed.json'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  const refreshFirst=url.origin===self.location.origin&&(
    event.request.mode==='navigate'||
    url.pathname.endsWith('/index.html')||
    url.pathname.endsWith('/app.js')||
    url.pathname.endsWith('/styles.css')
  );
  if(refreshFirst){
    event.respondWith(fetch(event.request,{cache:'no-store'}).then(response=>{
      if(response&&response.ok)caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
    if(response&&response.ok&&url.origin===self.location.origin)caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));
    return response;
  })));
});