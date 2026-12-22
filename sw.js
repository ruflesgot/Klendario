// Guarda o app no aparelho para abrir sem internet. Com internet, busca a versão nova da página.
const CACHE = 'calendario-1';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'archivo.woff2', 'icone-192.png', 'icone-512.png', 'icone-apple.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('calendario-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    const rede = fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
      if (r.ok) await (await caches.open(CACHE)).put('./', r.clone());
      return r;
    });
    e.waitUntil(rede.catch(() => {}));
    const espera = new Promise((_, falha) => setTimeout(falha, 2500));
    e.respondWith(Promise.race([rede, espera]).then(r => r.ok ? r : Promise.reject()).catch(async () => (await caches.match('./')) || rede));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
