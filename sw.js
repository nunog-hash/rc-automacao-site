/* Guarda o site no aparelho, para abrir sem rede. Ao publicar alterações, mudar o número da versão. */
const V = 'rc-3';
const F = ['./', 'index.html', 'css/site.css?v=3', 'js/casa.js?v=3', 'js/dados.js?v=3', 'js/intro.js?v=3', 'js/logo-data.js?v=3', 'js/logo.js?v=3', 'js/mexer.js?v=3', 'js/site.js?v=3', 'fonts/jost.woff2', 'fonts/rc-display.woff2', 'img/arieiro.webp', 'img/automacao.webp', 'img/bombas.webp', 'img/celio-sousa.webp', 'img/cofinanciado.png', 'img/comando.webp', 'img/ecm.webp', 'img/etar.webp', 'img/jpii.webp', 'img/promenade.webp', 'img/quadros-bt.webp', 'img/quadros-coluna.webp', 'img/quadros-obra.webp', 'img/raul-mendonca.webp', 'img/socorridos.webp', 'audio/intro.mp3', 'privacidade.html', 'manifest.json', 'icons/icone.svg', 'icons/icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rc-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const guarda = (r, k) => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(k, c)); } return r; };
/* o iPhone pede a música aos bocados: responde-se com o bocado certo */
async function bocado(req) {
  const m = await caches.match(req.url, { ignoreSearch: true }); if (!m) return fetch(req);
  const b = await m.arrayBuffer(), [, a, z] = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range')) || [0, 0, ''];
  const i = +a, f = z ? Math.min(+z, b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(i, f + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${i}-${f}/${b.byteLength}`, 'Content-Length': f - i + 1, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.headers.has('range')) return e.respondWith(bocado(q));
  /* páginas, estilos e código: primeiro a rede. Imagens, letras e música: primeiro a cópia */
  if (q.mode === 'navigate' || /\.(css|js|json)$/.test(u.pathname)) {
    return e.respondWith(fetch(q).then(r => guarda(r, q.mode === 'navigate' ? u.pathname : q)).catch(async () =>
      (await caches.match(q, { ignoreSearch: true })) || (q.mode === 'navigate' ? caches.match('index.html') : Response.error())));
  }
  e.respondWith(caches.match(q).then(m => m || fetch(q).then(r => guarda(r, q))));
});
