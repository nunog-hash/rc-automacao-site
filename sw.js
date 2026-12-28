/* Guarda o site no aparelho, para abrir sem rede. Ao publicar alterações, mudar o número da versão. */
const V = 'rc-1';
const F = ['./', 'index.html', 'css/site.css', 'js/casa.js', 'js/dados.js', 'js/intro.js', 'js/logo-data.js', 'js/logo.js', 'js/site.js', 'fonts/jost.woff2', 'img/arieiro.webp', 'img/automacao.webp', 'img/bombas.webp', 'img/celio-sousa.webp', 'img/cofinanciado.png', 'img/comando.webp', 'img/ecm.webp', 'img/etar.webp', 'img/jpii.webp', 'img/promenade.webp', 'img/quadros-bt.webp', 'img/quadros-coluna.webp', 'img/quadros-obra.webp', 'img/raul-mendonca.webp', 'img/socorridos.webp', 'privacidade.html', 'manifest.json', 'icons/icone.svg', 'icons/icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rc-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* páginas: primeiro a rede, depois a cópia. Restantes ficheiros: a cópia, e actualiza por trás */
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(x => x.put(u.pathname, c))); } return r; })
      .catch(async () => (await caches.match(u.pathname)) || caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(m => {
    const n = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
    if (m) { e.waitUntil(n.catch(() => {})); return m; }
    return n;
  }));
});
