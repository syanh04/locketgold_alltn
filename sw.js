const CACHE='locket-toolkit-v27';
const ASSETS=['./','./index.html','./style.css','./src/app.js','./src/core.js','./src/core.js?v=27','./src/tools.js','./src/video.js','./src/video.js?v=27','./src/frames.js','./src/ai.js','./src/ai-client.js','./src/diagnostics.js','./src/diagnostics-ui.js','./src/share.js','./src/share-ui.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('locket-toolkit-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith(fetch(event.request,{cache:'no-store'}).catch(async()=>{const cached=await caches.match(event.request);if(cached)return cached;return new Response('Không có kết nối mạng',{status:503})}))});

