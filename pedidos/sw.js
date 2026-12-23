/* v2: las páginas siempre se piden frescas (sin caché del navegador) */
// Pedidos La House. Sube la versión al cambiar index.html.
const C="pedidos-v3";
const FILES=["./","index.html","icon-192.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
// Solo borra sus propias versiones viejas: no toca las cachés de las otras apps.
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("pedidos-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  const own=u.origin===location.origin&&u.pathname.startsWith(new URL(self.registration.scope).pathname);
  const lib=u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/");
  const font=u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com";
  if(!own&&!lib&&!font)return; // Firestore y login van siempre directo a internet
  if(own&&(u.pathname.endsWith("contenido.enc")||u.pathname.endsWith("version.txt")))return; // el contenido se guarda descifrado por la app
  if(own){e.respondWith((e.request.mode==="navigate"?fetch(e.request.url,{cache:"no-cache",credentials:"same-origin",redirect:"manual"}):fetch(e.request)).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(e.request,cp));return x})));
});
