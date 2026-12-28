/* Movimento do site: textos que se compõem, fios que vibram, imagens que acompanham o scroll e o rato. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { clamp, lerp, seg, out } = RC.math, root = document.documentElement;
  const calmo = RC.reduced(), rato = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- letras: cada palavra é uma janela, cada letra sobe para o lugar ---------- */
  function letras(txt, i0 = 0) {
    let n = i0;
    return txt.split(' ').map(p => `<span class="pl">${[...p].map(c => `<i style="--i:${n++}">${c}</i>`).join('')}</span>`).join(' ');
  }
  /* manchete: muda com o quadro que está aberto */
  const mm = $('#manchete');
  if (mm) {
    mm.innerHTML = RC.MANCHETES.map((m, i) => `<span class="mf${i ? '' : ' on'}">${letras(m)}</span>`).join('');
    const f = $$('.mf', mm);
    document.addEventListener('rc:quadro', e => f.forEach((x, i) => {
      if (x.classList.contains('on') && i !== e.detail) { x.classList.add('sai'); setTimeout(() => x.classList.remove('sai'), 700); }
      x.classList.toggle('on', i === e.detail);
    }));
  }
  /* títulos das secções */
  $$('main h2, .soc h3').forEach(h => {
    if (calmo) return;
    const t = h.textContent.trim(); h.setAttribute('aria-label', t);
    h.innerHTML = `<span aria-hidden="true">${letras(t)}</span>`; h.classList.add('tit');
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { h.classList.add('on'); o.disconnect(); } }), { rootMargin: '0px 0px -12% 0px' }).observe(h);
  });
  /* números que contam */
  const conta = (el, de, ate, fim) => {
    if (calmo) return; const t0 = performance.now();
    (function f(now) { const p = out(seg(now - t0, 0, 1100)); el.textContent = Math.round(lerp(de, ate, p)) + fim; if (p < 1) requestAnimationFrame(f); })(t0);
  };
  const nio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; nio.unobserve(e.target);
    const m = e.target.textContent.match(/^(\d+)(.*)$/); if (m) conta(e.target, +m[1] > 1900 ? +m[1] - 16 : 0, +m[1], m[2]);
  }), { threshold: .6 });
  $$('.ob-t em, #hs b').forEach(e => nio.observe(e));

  /* ---------- frase que se acende ---------- */
  const fr = $('#frase'), ps = [];
  if (fr) {
    const t = fr.textContent.trim(); fr.setAttribute('aria-label', t);
    fr.innerHTML = t.split(' ').map(p => `<span aria-hidden="true">${p}</span>`).join(' '); ps.push(...fr.children);
  }

  /* ---------- os treze fios do primeiro logótipo ---------- */
  const NOTAS = [41, 48, 53, 57, 60, 64, 65, 69, 72, 76, 77, 81, 84];
  let ctx = null;
  function nota(i, v) {
    if (!RC.som) return;
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime, f = 440 * Math.pow(2, (NOTAS[i] - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + .9);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 + .11 * v, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + 1.9);
    [['triangle', 1, 1], ['sawtooth', 1.002, .22]].forEach(([ty, r, a]) => { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = ty; o.frequency.value = f * r; q.gain.value = a; o.connect(q).connect(lp); o.start(t); o.stop(t + 2); });
    lp.connect(g).connect(ctx.destination);
  }
  const fi = $('#fios'), cv = fi && $('canvas', fi);
  let W = 0, H = 0, dpr = 1, vivo = false, fr1 = 0; const F = NOTAS.map(() => ({ a: 0, y: .5, t: 0 }));
  const fx = i => W * (.5 + (i - 6) / 13.2);
  function mede() { if (!cv) return; dpr = Math.min(2, devicePixelRatio || 1); W = fi.clientWidth; H = fi.clientHeight; cv.width = W * dpr; cv.height = H * dpr; pinta(performance.now()); }
  function pinta(now) {
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    let mexe = false;
    F.forEach((s, i) => {
      const dt = (now - s.t) / 1000, a = s.a * Math.exp(-dt * 2.3), x = fx(i), d = a * Math.sin(dt * (26 + i * 2.2)), y = s.y * H;
      if (a > .35) mexe = true;
      const e = clamp(a / 26);
      c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + d * 2, y, x, H);
      c.strokeStyle = `rgba(${Math.round(lerp(120, 0, e))},${Math.round(lerp(138, 190, e))},${Math.round(lerp(196, 255, e))},${lerp(.42, 1, e)})`; c.lineWidth = lerp(1.5, 3, e); c.stroke();
    });
    return mexe;
  }
  const anima = now => { fr1 = pinta(now) && vivo ? requestAnimationFrame(anima) : 0; };
  function toca(i, y, v) { const n = performance.now(), s = F[i]; s.a = Math.min(46, 9 + v * 46); s.y = clamp(y); s.t = n; if (!fr1) fr1 = requestAnimationFrame(anima); }
  if (cv) {
    new ResizeObserver(mede).observe(fi); mede();
    new IntersectionObserver(es => { vivo = es[0].isIntersecting; }, { threshold: 0 }).observe(fi);
    let px = null, pt = 0;
    fi.addEventListener('pointermove', e => {
      const b = fi.getBoundingClientRect(), x = e.clientX - b.left, y = (e.clientY - b.top) / b.height, n = performance.now();
      if (px !== null && n - pt < 200) { const v = clamp(Math.abs(x - px) / Math.max(6, n - pt) / 2.4); F.forEach((_, i) => { const k = fx(i); if ((px - k) * (x - k) < 0) { toca(i, y, v); nota(i, v); } }); }
      px = x; pt = n;
    });
    fi.addEventListener('pointerleave', () => { px = null; });
    fi.addEventListener('pointerdown', e => { const b = fi.getBoundingClientRect(), x = e.clientX - b.left; let k = 0; F.forEach((_, i) => { if (Math.abs(fx(i) - x) < Math.abs(fx(k) - x)) k = i; }); toca(k, (e.clientY - b.top) / b.height, .6); nota(k, .6); px = x; pt = performance.now(); });
    $('.fi-d', fi).textContent = rato ? 'Passe o rato pelos fios' : 'Passe o dedo pelos fios';
  }
  if (calmo) { ps.forEach(p => { p.style.opacity = 1; }); return; }

  /* ---------- scroll ---------- */
  const obs = $$('.ob').map(e => ({ e, i: $('img', e) })), bicos = $$('.casa, .hist, .cont'), duo = $$('.soc figure').map(e => ({ e, p: $('img', e), s: $('.sinal', e) }));
  const mq = $$('.mq-r'); let vy = 0, ly = scrollY, lt = performance.now(), mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  const tq = $$('.tile');
  let foto = [];
  function passo(now) {
    requestAnimationFrame(passo);
    if (document.hidden || root.classList.contains('intro-on') && !root.classList.contains('pronto')) return;
    const y = scrollY, dt = Math.max(8, now - lt), v = (y - ly) / dt; vy = lerp(vy, v, .14); ly = y; lt = now;
    const parado = Math.abs(vy) < .002 && Math.abs(mx - cx) + Math.abs(my - cy) < .0008; cx = lerp(cx, mx, .07); cy = lerp(cy, my, .07);
    if (parado && foto[0] === y && foto[1] === innerWidth) return; foto = [y, innerWidth];
    const vh = innerHeight, perto = r => r.bottom > -60 && r.top < vh + 60;
    root.style.setProperty('--pg', (y / Math.max(1, root.scrollHeight - vh)).toFixed(4));
    /* topo: fotografia e sinais acompanham o rato */
    if (y < vh) tq.forEach((t, i) => { const a = t.getAttribute('aria-pressed') === 'true'; t.firstElementChild.style.translate = a ? `${(-cx * 34).toFixed(1)}px ${(-cy * 22 + y * .12).toFixed(1)}px` : ''; t.children[1].style.translate = a ? '' : `${(cx * (16 + i * 6)).toFixed(1)}px ${(cy * 26).toFixed(1)}px`; });
    /* frase */
    if (fr) { const r = fr.getBoundingClientRect(); if (perto(r)) { const p = seg(vh * .86 - r.top, 0, r.height + vh * .34) * (ps.length + 3); ps.forEach((s, i) => { s.style.opacity = lerp(.2, 1, clamp((p - i) / 3)).toFixed(3); }); if (Math.abs(vy) > .5 && Math.random() < .16) toca(Math.random() * 13 | 0, .2 + Math.random() * .6, clamp(Math.abs(vy) / 9)); } }
    /* secções que entram em cunha, como o sinal do logótipo */
    bicos.forEach(b => { const r = b.getBoundingClientRect(); if (r.top < vh + 60 && r.bottom > 0) { const h = clamp((r.top - vh * .12) / (vh * .88)) * Math.min(150, innerWidth * .13); b.style.clipPath = h > .5 ? `polygon(0 ${h}px,50% 0,100% ${h}px,100% 100%,0 100%)` : ''; } });
    /* fotografias das obras */
    obs.forEach(o => { const r = o.e.getBoundingClientRect(); if (r.width && perto(r)) o.i.style.translate = `0 ${(((r.top + r.height / 2) / vh - .5) * -r.height * .16).toFixed(1)}px`; });
    /* sócios: a figura e o sinal andam a velocidades diferentes */
    duo.forEach((d, i) => { const r = d.e.getBoundingClientRect(); if (perto(r)) { const p = (r.top + r.height / 2) / vh - .5; d.p.style.translate = `${(cx * 26).toFixed(1)}px 0`; d.s.style.translate = `${(-cx * 60).toFixed(1)}px ${(p * 130 - cy * 24).toFixed(1)}px`; d.s.style.rotate = (i ? 0 : p * 60).toFixed(1) + 'deg'; } });
    /* marcas: aceleram com o scroll */
    mq.forEach(m => { const a = m.getAnimations()[0]; if (a) a.playbackRate = 1 + Math.min(7, Math.abs(vy) * 2.6); });
  }
  requestAnimationFrame(passo);

  /* ---------- obras: inclinação e losango que segue o rato ---------- */
  if (rato) {
    const g = $('#ob-g'), q = document.createElement('div'); q.className = 'segue'; q.setAttribute('aria-hidden', 'true'); q.innerHTML = '<span>Ver</span>'; document.body.append(q);
    let qx = 0, qy = 0, tx = 0, ty = 0, on = false, rf = 0;
    const anda = () => { qx = lerp(qx, tx, .2); qy = lerp(qy, ty, .2); q.style.transform = `translate(${qx}px,${qy}px)`; rf = on || Math.abs(qx - tx) > .5 ? requestAnimationFrame(anda) : 0; };
    g.addEventListener('pointermove', e => {
      const c = e.target.closest('.ob'); tx = e.clientX; ty = e.clientY; if (!on) { on = true; qx = tx; qy = ty; q.classList.add('on'); } if (!rf) rf = requestAnimationFrame(anda);
      if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--rx', ((.5 - (ty - r.top) / r.height) * 7).toFixed(2) + 'deg'); c.style.setProperty('--ry', (((tx - r.left) / r.width - .5) * 7).toFixed(2) + 'deg'); }
    });
    const larga = c => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
    g.addEventListener('pointerout', e => { const c = e.target.closest('.ob'); if (c && !c.contains(e.relatedTarget)) larga(c); });
    const sai = () => { on = false; q.classList.remove('on'); };
    g.addEventListener('pointerleave', sai); g.addEventListener('click', sai);
  }
})();
