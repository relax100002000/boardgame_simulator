/* 桌遊模擬器 service worker：網路優先，離線時改用快取。
 * 入口頁安裝時就存好；各遊戲開過一次後才會存。SHELL 清單有增減時，把 VERSION 加 1。 */
var PREFIX = 'boardgame-sim-', VERSION = 'v1', CACHE = PREFIX + VERSION;
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  // 同一個 github.io 網域還有其他 App 的快取，只清自己的舊版
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request, url = new URL(req.url);
  if(req.method !== 'GET' || url.origin !== self.location.origin) return;
  var key = url.origin + url.pathname;   // 去掉 ?v=時間、?room=，避免同一個檔案重複存
  e.respondWith(
    fetch(req, req.destination === 'image' ? {} : {cache: 'no-cache'}).then(function(res){
      if(res.status === 200 && !res.redirected){
        var copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(function(c){ return c.put(key, copy); }).catch(function(){}));
      }
      return res;
    }).catch(function(){
      return caches.open(CACHE).then(function(c){ return c.match(key); }).then(function(hit){
        if(hit) return hit;
        if(req.mode !== 'navigate') return Response.error();
        return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>離線中</title>'
          + '<body style="font-family:sans-serif;padding:24px"><h1 style="font-size:20px">目前離線</h1><p>這個遊戲還沒在這台裝置開過，連上網路後再試一次。</p><p><a href="'
          + self.registration.scope + 'index.html">回到桌遊列表</a></p>', {headers: {'Content-Type': 'text/html; charset=utf-8'}});
      });
    })
  );
});
