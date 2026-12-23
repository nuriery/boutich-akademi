const CACHE = 'boutich-akademi-be39e5cc';
const SHELL = ['./','./index.html','./vendor/supabase.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE && k!=='boutich-share').map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('push', e => { let d = {}; try{ d = e.data ? e.data.json() : {}; }catch(_){ d = {title:'Boutich Akademi', body:e.data ? e.data.text() : ''}; }
  e.waitUntil(self.registration.showNotification(d.title || 'Boutich Akademi', {body:d.body || '', tag:d.tag, icon:'icons/icon-192.png', badge:'icons/icon-192.png', data:{url:d.url || './#gorevler'}})); });
self.addEventListener('notificationclick', e => { e.notification.close(); const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(cs => { for(const c of cs){ if('focus' in c){ c.navigate(url).catch(()=>{}); return c.focus(); } } return clients.openWindow(url); })); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(e.request.method==='POST' && u.origin===location.origin && u.pathname.endsWith('/share')){   // rehberden paylaşılan kişi
    e.respondWith((async()=>{ const fd = await e.request.formData(); const files = [];
      for(const f of fd.getAll('contact')) if(f && typeof f.text==='function') files.push(await f.text());
      const data = {title:fd.get('title')||'', text:fd.get('text')||'', url:fd.get('url')||'', files};
      const c = await caches.open('boutich-share'); let list = []; try{ const old = await c.match('./share-inbox'); if(old){ const o = await old.json(); list = Array.isArray(o) ? o : [o]; } }catch(_){}
      list.push(data); await c.put('./share-inbox', new Response(JSON.stringify(list), {headers:{'Content-Type':'application/json'}}));
      return Response.redirect(new URL('./?share=1', self.registration.scope).href, 303); })());
    return;
  }
  if(e.request.method!=='GET' || u.origin!==location.origin) return;   // veritabanı istekleri her zaman ağdan
  e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r=>{   // GitHub 10 dk önbelleğini atla: her açılışta en yeni sürüm
 const c=r.clone(); caches.open(CACHE).then(x=>x.put(e.request,c)); return r; }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
