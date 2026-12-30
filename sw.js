'use strict';
const root=self.registration.scope,version='a035b8e6d85e7543',cacheId=root+version;
const files=['index.html','game.bin','app.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheId);
 await cache.addAll(files.map(f=>new Request(root+f,{cache:'reload',credentials:'omit',redirect:'error'})));
 const game=await cache.match(root+'game.bin'),page=await cache.match(root+'index.html');
 const sha=await crypto.subtle.digest('SHA-256',await game.arrayBuffer());
 const id=Array.from(new Uint8Array(sha),v=>v.toString(16).padStart(2,'0')).join('');
 if(id!=='a035b8e6d85e7543134ec5a9f1497644cb59cc811e0a7ce716f4160bd5c1b95d'||!(await page.text()).includes(version))throw new Error('Incomplete update');
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(root))return;
 let f=u.pathname.slice(new URL(root).pathname.length)||'index.html';
 if(!files.includes(f)&&f!=='launch.webmanifest')return;
 e.respondWith((async()=>{
  const c=await caches.open(cacheId);
  const data=await c.match(root+f);
  if(data)return data;
  if(f==='launch.webmanifest')return (await c.match(root+'app.webmanifest'))||fetch(root+'app.webmanifest');
  const resp=await fetch(root+f,{cache:'no-store'});
  if(resp.ok)await c.put(root+f,resp.clone());
  return resp
 })())
})

self.addEventListener('message',e=>{
 if(e.data==='beat-ninja-version'&&e.ports[0])e.ports[0].postMessage({version:'1.8.25',build:version})
});
