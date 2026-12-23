/* Olivia app shell cache + push handlers */
var V='olivia-v2', SHELL=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){ e.waitUntil(caches.open(V).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate',function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);})); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch',function(e){
  var r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin) return;           // never touch the Apps Script api
  e.respondWith(fetch(r,{cache:'no-store'}).then(function(res){ var cp=res.clone(); caches.open(V).then(function(c){ c.put(r,cp); }); return res; }).catch(function(){ return caches.match(r).then(function(m){ return m||caches.match('index.html'); }); }));
});
self.addEventListener('push',function(e){
  var d={}; try{ d=e.data?e.data.json():{}; }catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'Olivia',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'olivia'}));
});
self.addEventListener('notificationclick',function(e){ e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window'}).then(function(cs){ if(cs.length) return cs[0].focus(); return self.clients.openWindow('./'); })); });
