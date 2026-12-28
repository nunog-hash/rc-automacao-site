/* Movimento do site: textos que se compõem, o sinal que se transforma, imagens que acompanham o scroll e o rato. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { clamp, lerp, seg, out, inOut } = RC.math, root = document.documentElement;
  const calmo = RC.reduced(), rato = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- letras: cada palavra é uma janela, cada letra sobe para o lugar ---------- */
  function letras(txt) { let n = 0; return txt.split(' ').map(p => `<span class="pl">${[...p].map(c => `<i style="--i:${n++}">${c}</i>`).join('')}</span>`).join(' '); }
  const mm = $('#manchete');
  mm.innerHTML = RC.AREAS.slice(0, 4).map((a, i) => `<span class="mf${i ? '' : ' on'}">${letras(a.manchete)}</span>`).join('');
  const mf = $$('.mf', mm);
  document.addEventListener('rc:quadro', e => { if (e.detail < 0) return; mf.forEach((x, i) => {
    if (x.classList.contains('on') && i !== e.detail) { x.classList.add('sai'); setTimeout(() => x.classList.remove('sai'), 700); }
    x.classList.toggle('on', i === e.detail);
  }); });
  if (!calmo) $$('main h2').forEach(h => {
    const t = h.textContent.trim(); h.setAttribute('aria-label', t);
    h.innerHTML = `<span aria-hidden="true">${letras(t)}</span>`; h.classList.add('tit');
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { h.classList.add('on'); o.disconnect(); } }), { rootMargin: '0px 0px -12% 0px' }).observe(h);
  });
  const conta = (el, de, ate, fim) => { const t0 = performance.now(); (function f(now) { const p = out(seg(now - t0, 0, 1100)); el.textContent = Math.round(lerp(de, ate, p)) + fim; if (p < 1) requestAnimationFrame(f); })(t0); };
  const nio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; nio.unobserve(e.target); const m = e.target.textContent.match(/^(\d+)(.*)$/); if (m && !calmo) conta(e.target, +m[1] > 1900 ? +m[1] - 16 : 0, +m[1], m[2]); }), { threshold: .6 });
  $$('.ob-t em, #hs b').forEach(e => nio.observe(e));

  /* ---------- os quatro passos: o sinal do logótipo transforma-se com o scroll ---------- */
  /* cada sinal são duas linhas de três pontos (esquerda e direita), que viajam de um sinal para o seguinte */
  const FORMA = [
    [[[-23, -43], [-23, 0], [-23, 43]], [[23, -43], [23, 0], [23, 43]]],
    [[[-40, -38], [40, 0], [-40, 38]], [[-40, -38], [40, 0], [-40, 38]]],
    [[[0, -40], [-40, 0], [0, 40]], [[0, -40], [40, 0], [0, 40]]],
    [[[0, -40], [-18.5, 1], [-37, 42]], [[0, -40], [18.5, 1], [37, 42]]]
  ];
  const ps = $('#passos'), tr = $('#ps-s path'), li = $$('.ps-t li'), mini = $$('.ps-m i');
  function forma(p) {
    const i = Math.min(2, Math.floor(p)), q = inOut(seg(p - i, .2, .8));
    const [E, D] = FORMA[i].map((l, k) => l.map((v, j) => [lerp(v[0], FORMA[i + 1][k][j][0], q), lerp(v[1], FORMA[i + 1][k][j][1], q)]));
    const junto = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .8, L = l => l.map(v => v.map(n => n.toFixed(2)).join(' ')).join('L');
    tr.setAttribute('d', junto(E[1], D[1]) ? 'M' + L(D) : !junto(E[0], D[0]) ? `M${L(E)}M${L(D)}` : junto(E[2], D[2]) ? `M${L([E[2], E[1], E[0], D[1]])}Z` : `M${L([E[2], E[1], E[0], D[1], D[2]])}`);
  }
  forma(0);
  let passo0 = -1;
  function passos(p) { forma(p); const k = Math.round(p); if (k !== passo0) { passo0 = k; li.forEach((e, i) => { e.classList.toggle('on', i === k); e.classList.toggle('foi', i < k); }); mini.forEach((e, i) => e.classList.toggle('on', i === k)); } }
  passos(0);
  if (calmo) { ps.classList.add('calmo'); return; }

  /* ---------- scroll e rato ---------- */
  const obs = $$('.ob').map(e => ({ e, i: $('img', e) })), duo = $$('.soc figure').map(e => ({ e, p: $('img', e), s: $('.sinal', e) })), mq = $$('.mq-r'), tq = $$('.tile'), top = $('.top'), wm = $('#wm');
  let vy = 0, ly = scrollY, lt = performance.now(), mx = 0, my = 0, cx = 0, cy = 0, foto = [];
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  function passo(now) {
    requestAnimationFrame(passo);
    if (document.hidden || root.classList.contains('intro-on')) return;
    const y = scrollY, v = (y - ly) / Math.max(8, now - lt); vy = lerp(vy, v, .14); ly = y; lt = now;
    const parado = Math.abs(vy) < .002 && Math.abs(mx - cx) + Math.abs(my - cy) < .0008; cx = lerp(cx, mx, .07); cy = lerp(cy, my, .07);
    if (parado && foto[0] === y && foto[1] === innerWidth) return; foto = [y, innerWidth];
    const vh = innerHeight, perto = r => r.bottom > -60 && r.top < vh + 60;
    root.style.setProperty('--pg', (y / Math.max(1, root.scrollHeight - vh)).toFixed(4));
    top.classList.toggle('com', wm.getBoundingClientRect().bottom < top.offsetHeight + 4);
    if (y < vh) tq.forEach((t, i) => { const a = t.getAttribute('aria-pressed') === 'true'; t.children[0].style.translate = `${(-cx * 26).toFixed(1)}px ${(-cy * 26).toFixed(1)}px`; t.children[1].style.translate = a ? '' : `${(cx * (14 + i * 7)).toFixed(1)}px ${(cy * 24).toFixed(1)}px`; });
    const r0 = ps.getBoundingClientRect(); if (perto(r0)) { passos(clamp(-r0.top / Math.max(1, r0.height - vh)) * 3); tr.parentNode.style.transform = `perspective(900px) rotateX(${(-cy * 22).toFixed(2)}deg) rotateY(${(cx * 28).toFixed(2)}deg)`; }
    obs.forEach(o => { const r = o.e.getBoundingClientRect(); if (r.width && perto(r)) o.i.style.translate = `0 ${(((r.top + r.height / 2) / vh - .5) * -r.height * .16).toFixed(1)}px`; });
    duo.forEach((d, i) => { const r = d.e.getBoundingClientRect(); if (perto(r)) { const p = (r.top + r.height / 2) / vh - .5; d.p.style.translate = `${(cx * 26).toFixed(1)}px 0`; d.s.style.translate = `${(-cx * 60).toFixed(1)}px ${(p * 130 - cy * 24).toFixed(1)}px`; d.s.style.rotate = (i ? 0 : p * 60).toFixed(1) + 'deg'; } });
    mq.forEach(e => { const a = e.getAnimations()[0]; if (a) a.playbackRate = 1 + Math.min(7, Math.abs(vy) * 2.6); });
  }
  requestAnimationFrame(passo);

  /* ---------- obras: inclinação e losango que segue o rato ---------- */
  if (!rato) return;
  const g = $('#ob-g'), q = document.createElement('div'); q.className = 'segue'; q.setAttribute('aria-hidden', 'true'); q.innerHTML = '<span>Ver</span>'; document.body.append(q);
  let qx = 0, qy = 0, tx = 0, ty = 0, on = false, rf = 0;
  const anda = () => { qx = lerp(qx, tx, .2); qy = lerp(qy, ty, .2); q.style.transform = `translate(${qx}px,${qy}px)`; rf = on || Math.abs(qx - tx) > .5 ? requestAnimationFrame(anda) : 0; };
  g.addEventListener('pointermove', e => {
    const c = e.target.closest('.ob'); tx = e.clientX; ty = e.clientY; if (!on && c) { on = true; qx = tx; qy = ty; q.classList.add('on'); } if (!rf) rf = requestAnimationFrame(anda);
    if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--rx', ((.5 - (ty - r.top) / r.height) * 7).toFixed(2) + 'deg'); c.style.setProperty('--ry', (((tx - r.left) / r.width - .5) * 7).toFixed(2) + 'deg'); }
  });
  g.addEventListener('pointerout', e => { const c = e.target.closest('.ob'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
  const sai = () => { on = false; q.classList.remove('on'); }; g.addEventListener('pointerleave', sai); g.addEventListener('click', sai);
})();
