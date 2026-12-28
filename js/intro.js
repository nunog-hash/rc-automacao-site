/* Intro: a história contada dentro do logótipo.
   O logótipo monta-se, a câmara entra em cada quadro, e no fim ele pousa no topo do site.
   Tudo é função do tempo: draw(t). Dá para pausar, saltar e recuar. */
(function () {
  const M = RC.math, { seg, lerp, out, inOut, back, clamp } = M, N = RC_LOGO.new, O = RC_LOGO.old;
  const el = document.getElementById('intro'); if (!el) return;
  /* entrada em cada capítulo, em segundos (a música está acertada com estes tempos) */
  const CH = [3.4, 8.4, 14.4, 20.4], IDA = [3.0, 8.0, 14.0, 20.1], FIM = 25.7, POUSA = 26.9, TOTAL = 28.1;
  const TXT = [
    ['2010', 'Nasce a RC Automação, no Funchal, a 12 de Abril.', 3.9, 5.95],
    ['2010', 'À frente da casa, os dois sócios: Raul Mendonça e Célio Sousa.', 5.95, 8.0],
    ['2021', '31 pessoas na equipa, 750\u00a0kW de painéis na Empresa de Cervejas da Madeira e a automação das águas da ARM.', 8.9, 13.9],
    ['2023', 'O primeiro logótipo fechava com quatro sinais.', 14.9, 16.05],
    ['2023', 'Hoje, cada sinal tem o seu quadro.', 18.0, 19.8],
    ['2026', 'Contrato com a ARM para o sistema solar da Central Dessalinizadora do Porto Santo.', 21.2, 25.4]
  ];
  const CX = [73.4, 93.43, 113.53, 133.64], CY = 9.385, Q = 17.606;
  /* movimentos da câmara: de, até, quadro de partida, quadro de chegada (-1 = logótipo inteiro) */
  const CAM = [[3.0, 4.1, -1, 0], [8.0, 9.0, 0, 1], [14.0, 15.0, 1, 2], [16.9, 18.4, 2, -1], [20.1, 21.2, -1, 3], [25.6, 26.7, 3, -1]];
  const sg = i => `<svg viewBox="${CX[i] - 8.8} .58 17.6 17.6" aria-hidden="true"><path d="${N.glyphs[i]}"/></svg>`;
  const antigo = `<svg class="i-old" viewBox="20 10 1940 510" aria-hidden="true"><rect class="o-b" x="514" y="28" width="1420" height="279"/>
    ${O.letters.map((d, i) => `<path class="${i < 2 ? 'o-l' : 'o-m'}" d="${d}"/>`).join('')}${O.wires.map(() => '<path class="o-w"/>').join('')}
    <path class="o-s" d="M1453 498H1533"/><path class="o-s" d="M1573 420L1655 459 1573 497"/><path class="o-s o-d" d="M1770 420L1813 463 1770 506 1727 463Z"/><path class="o-s" d="M1852 500L1890 422 1928 500"/></svg>`;

  el.innerHTML = `
    <svg class="i-mundo" aria-hidden="true"><defs><clipPath id="i-clip"><rect x="0" y="26.4" width="208" height="18.6"/></clipPath></defs>
      ${[0, 1, 2, 3].map(i => `<rect class="m-t"/><path class="m-g" d="${N.glyphs[i]}"/>`).join('')}
      <g class="m-w"><g clip-path="url(#i-clip)"><path class="m-l rc-a" d="${N.R}"/><path class="m-l rc-a" d="${N.C}"/>${N.letters.map(d => `<path class="m-l rc-t" d="${d}"/>`).join('')}</g><path class="m-b rc-a" d="${N.til}"/><path class="m-b rc-a" d="${N.ced}"/></g></svg>
    <div class="i-lay" data-k="0">${antigo}<div class="i-duo"><img src="img/raul-mendonca.webp" alt=""><img src="img/celio-sousa.webp" alt=""></div></div>
    <div class="i-lay" data-k="1"><div class="i-f"><img src="img/ecm.webp" alt=""><span>Empresa de Cervejas da Madeira</span></div><div class="i-f"><img src="img/bombas.webp" alt=""><span>Estação Elevatória dos Socorridos</span></div></div>
    <div class="i-lay" data-k="2">${antigo}</div>
    <div class="i-lay" data-k="3"><div class="i-f"><img src="img/promenade.webp" alt=""><span>Hotel Pestana Promenade, 228\u00a0kW</span></div></div>
    <svg class="i-los" aria-hidden="true"><path fill="none" stroke="#fff" stroke-linejoin="miter"/></svg>
    <div class="i-text">${TXT.map((c, i) => `<div class="i-c"><b><span>${c[0]}</span></b><p>${i === 2 ? `<span class="i-31" aria-hidden="true">${'<i></i>'.repeat(31)}</span>` : ''}${c[1]}</p></div>`).join('')}</div>
    <div class="i-bar">${CH.map((c, i) => `<button type="button" data-ch="${i}" aria-label="Capítulo ${i + 1}: ${['2010', '2021', '2023', '2026'][i]}">${sg(i)}</button>`).join('')}
      <button type="button" class="i-som" aria-label="Ligar a música"></button><button type="button" class="i-skip">Saltar intro</button></div>
    <div class="i-gate" hidden><button type="button" class="g-on"><i class="g-q">${sg(0)}</i><b>Ligar</b><span>com música</span></button><button type="button" class="g-off">Ver sem som</button></div>`;

  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
  const mundo = $('.i-mundo'), tq = $$('.m-t'), tg = $$('.m-g'), mw = $('.m-w'), ml = $$('.m-l'), mb = $$('.m-b');
  const lay = $$('.i-lay'), duo = $$('.i-duo img'), f1 = lay[1].querySelectorAll('.i-f'), f3 = lay[3].querySelector('.i-f'), los = $('.i-los path');
  const old = [0, 2].map(k => { const s = lay[k].querySelector('svg'), a = c => [...s.querySelectorAll(c)]; return { s, b: a('.o-b')[0], l: a('.o-l,.o-m'), w: a('.o-w'), g: a('.o-s') }; });
  const chs = $$('.i-c'), txt = $('.i-text'), bar = $('.i-bar'), bars = $$('.i-bar [data-ch]'), ticks = $$('.i-31 i');
  const show = (e, v) => { e.style.visibility = v ? 'visible' : 'hidden'; };
  let W = 0, H = 0, casa = null, porta0 = null;

  function measure() {
    W = innerWidth; H = innerHeight;
    [mundo, $('.i-los')].forEach(s => s.setAttribute('viewBox', `0 0 ${W} ${H}`));
    const r = [...document.querySelectorAll('#tiles .tile')].map(e => e.getBoundingClientRect()), w = document.querySelector('#wm svg');
    casa = r.length === 4 && w ? { q: r, w: w.getBoundingClientRect() } : null;
  }
  function camara(t) {
    const s0 = Math.min(W * (W < 700 ? .9 : .74), 1180) / 208, s1 = Math.max(W, H) * 1.32 / Q, C0 = [104, 24.3];
    const foco = k => k < 0 ? { c: C0, s: s0 } : { c: [CX[k], CY], s: s1 };
    let k = -1, m = null;
    for (const c of CAM) { if (t >= c[1]) k = c[3]; else if (t > c[0]) { m = c; break; } }
    if (!m) return { ...foco(k), k, s0, s1 };
    const p = inOut(seg(t, m[0], m[1])), a = foco(m[2]), b = foco(m[3]);
    if (m[2] >= 0 && m[3] >= 0) {
      const fundo = Math.log(s1 / (Math.min(W, H) * .5 / Q)), s = Math.exp(Math.log(s1) - fundo * Math.sin(Math.PI * p));
      return { c: [lerp(a.c[0], b.c[0], p), CY], s, s0, s1 };
    }
    /* aproximação a um ponto: esse ponto não treme enquanto a escala muda */
    const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), p)), T = m[3] >= 0 ? b : a, z = (s1 / s - 1) / (s1 / s0 - 1);
    return { c: [lerp(T.c[0], C0[0], z), lerp(T.c[1], C0[1], z)], s, s0, s1 };
  }

  function draw(t) {
    if (!W) measure();
    const cam = camara(t), { s } = cam, px = x => W / 2 + (x - cam.c[0]) * s, meio = H * lerp(.42, .5, clamp(Math.log(s / cam.s0) / Math.log(cam.s1 / cam.s0) * 1.6)), py = y => meio + (y - cam.c[1]) * s;
    const pou = casa ? inOut(seg(t, POUSA, TOTAL - .1)) : 0, perto = seg(Math.log(s), Math.log(Math.min(W, H) * .55 / Q), Math.log(Math.max(W, H) * 1.3 / Q));

    /* ---- quadros e palavra ---- */
    const R = [];
    tq.forEach((e, i) => {
      let w = Q * s, h = w, x = px(CX[i] - Q / 2), y = py(CY - Q / 2), pop = 1;
      if (i === 0 && porta0) { const p = inOut(seg(t, .05, .75)); w = lerp(porta0.w, w, p); h = w; x = lerp(porta0.x, x, p); y = lerp(porta0.y, y, p); }
      else pop = back(seg(t, .25 + i * .14, .75 + i * .14));
      pop += Math.sin(Math.PI * seg(t, 2.25 + i * .17, 2.6 + i * .17)) * .09;
      if (pou) { const r = casa.q[i]; x = lerp(x, r.left, pou); y = lerp(y, r.top, pou); w = lerp(w, r.width, pou); h = lerp(h, r.height, pou); }
      const cx = x + w / 2, cy = y + h / 2, W1 = Math.max(0, w * pop), H1 = Math.max(0, h * pop);
      R.push({ x: cx - W1 / 2, y: cy - H1 / 2, w: W1, h: H1 });
      const a = { x: cx - W1 / 2, y: cy - H1 / 2, width: W1, height: H1, rx: Math.min(W1, H1) * .0846 }; for (const k in a) e.setAttribute(k, a[k]);
      /* sinal */
      const q = i === 0 ? 1 : out(seg(t, .55 + i * .14, 1.05 + i * .14)), k = Math.min(W1, H1) / Q, g = tg[i];
      const tr = i === 1 ? `translate(${(1 - q) * -6} 0)` : i === 2 ? `translate(${CX[2]} ${CY}) rotate(${(1 - q) * 180}) scale(${Math.max(.001, q)}) translate(${-CX[2]} ${-CY})` : i === 3 ? `translate(0 ${(1 - q) * 6})` : '';
      g.setAttribute('transform', `translate(${cx - CX[i] * k} ${cy - CY * k}) scale(${k}) ${tr}`);
      const cheio = i === 2 ? seg(t, 16.55, 16.9) : 0;
      g.style.opacity = q * lerp(1, .15, perto * (1 - cheio)) * (i === 2 && t > 16.3 && t < 16.88 ? 0 : 1);
    });
    let k = s, wx = px(0), wy = py(0);
    if (pou) { const r = casa.w, kk = r.width / 206; k = lerp(s, kk, pou); wx = lerp(wx, r.left - kk, pou); wy = lerp(wy, r.top - 23.6 * kk, pou); }
    mw.setAttribute('transform', `translate(${wx} ${wy}) scale(${k})`);
    ml.forEach((e, i) => e.setAttribute('transform', `translate(0 ${(1 - out(seg(t, .75 + i * .06, 1.35 + i * .06))) * 20})`));
    const bp = out(seg(t, 1.6, 2.05)); mb.forEach((e, i) => { e.setAttribute('transform', `translate(${(1 - bp) * (i ? -26 : 26)} 0)`); e.style.opacity = bp; });

    /* ---- o que se vê dentro de cada quadro ---- */
    const ON = [[3.3, 8.9], [8.1, 14.8], [14.2, 17.2], [20.2, 26.2]];
    lay.forEach((e, i) => {
      const on = t > ON[i][0] && t < ON[i][1]; show(e, on); if (!on) return;
      const r = R[i]; e.style.clipPath = `inset(${r.y.toFixed(1)}px ${(W - r.x - r.w).toFixed(1)}px ${(H - r.y - r.h).toFixed(1)}px ${r.x.toFixed(1)}px round ${(Math.min(r.w, r.h) * .0846).toFixed(1)}px)`;
    });
    /* primeiro logótipo, a branco: em 2010 desenha-se, em 2023 desfaz-se */
    old.forEach((o, j) => {
      const b = j ? 14.6 : 3.75, v = j ? 1.6 : 1, sai = j ? inOut(seg(t, 15.95, 16.5)) : inOut(seg(t, 5.6, 6.05)), T = (t - b) * v;
      if (t < b - .5 || sai >= 1 && !j) { o.s.style.opacity = 0; return; } o.s.style.opacity = 1;
      o.w.forEach((e, i) => { const p = out(seg(T, .02 + i * .045, .6 + i * .045)), y = O.wires[i][1]; e.setAttribute('d', `M${O.wires[i][0]} ${lerp(28, y, sai)}V${lerp(28, y, p) + .01}`); e.style.opacity = p && sai < 1 ? 1 : 0; });
      o.b.setAttribute('width', 1420 * inOut(seg(T, .4, 1))); o.b.style.opacity = 1 - sai;
      o.l.forEach((e, i) => { const p = back(seg(T, .6 + i * .04, .95 + i * .04)); e.setAttribute('transform', `translate(0 ${(1 - p) * -50 + sai * 60})`); e.style.opacity = clamp(p * 1.4) * (1 - sai); });
      o.g.forEach((e, i) => { const p = seg(T, 1.0 + i * .1, 1.3 + i * .1), d = j && i === 2; e.style.opacity = d ? (p && t < 16.3 ? 1 : 0) : p * (1 - sai); });
    });
    /* o losango antigo cresce até ser o do quadro novo */
    const lg = t >= 16.28 && t < 16.92; los.style.opacity = lg ? 1 : 0;
    if (lg) {
      const r = old[1].s.getBoundingClientRect(), k0 = r.width / 1940, p = inOut(seg(t, 16.3, 16.88));
      const cx = lerp(r.left + (1770 - 20) * k0, px(113.53), p), cy = lerp(r.top + (463 - 10) * k0, py(9.387), p), h = lerp(43 * k0, 3.76 * s, p);
      los.setAttribute('d', `M${cx} ${cy - h}L${cx + h} ${cy}L${cx} ${cy + h}L${cx - h} ${cy}Z`); los.setAttribute('stroke-width', lerp(7 * k0, .77 * s, p));
    }
    /* sócios */
    show(duo[0].parentNode, t > 5.85 && t < 8.9);
    duo.forEach((e, i) => { const p = out(seg(t, 5.85 + i * .12, 6.6 + i * .12)); show(e, p > 0 && t < 8.9); e.style.transform = `translateY(${(1 - p) * 104}%) scale(${lerp(1, 1.04, seg(t, 6, 8.6))})`; });
    /* fotografias: divisa e cunha */
    const chev = x => `polygon(-1% 0,${x}% 0,${x + 28}% 50%,${x}% 100%,-1% 100%)`, z = (e, a, b) => { e.firstElementChild.style.transform = `scale(${lerp(1.13, 1.02, seg(t, a, b))})`; };
    f1[0].style.clipPath = chev(lerp(-32, 104, inOut(seg(t, 8.45, 9.25)))); z(f1[0], 8.4, 12);
    f1[1].style.clipPath = chev(lerp(-32, 104, inOut(seg(t, 11.3, 12.3)))); z(f1[1], 11.3, 14.8);
    f1[0].lastElementChild.style.opacity = 1 - seg(t, 11.3, 11.7);
    const c1 = inOut(seg(t, 13.75, 14.35)); f1.forEach(e => { e.style.opacity = 1 - c1; });
    const wd = inOut(seg(t, 20.75, 21.6)), go = inOut(seg(t, 25.2, 25.8));
    f3.style.clipPath = `polygon(50% ${lerp(100, -160, wd)}%,${lerp(50, 190, wd)}% 100%,${lerp(50, -90, wd)}% 100%)`; f3.style.opacity = 1 - go; z(f3, 20.6, 25.8);

    /* ---- texto ---- */
    chs.forEach((c, i) => {
      const [, , a, b] = TXT[i], junto = i === 0 ? 1 : i === 1 ? -1 : 0, p = out(seg(t, a, a + .55)), q = inOut(seg(t, b, b + .4));
      const on = junto === 1 ? p > 0 && t < b : junto === -1 ? t >= a && q < 1 : p > 0 && q < 1; show(c, on); if (!on) return;
      c.querySelector('b span').style.transform = `translateY(${junto === 1 ? (1 - p) * 105 : junto === -1 ? -q * 105 : (1 - p) * 105 - q * 105}%)`;
      c.querySelector('p').style.opacity = out(seg(t, a + .15, a + .65)) * (1 - q) * (junto === 1 ? 1 - seg(t, b - .25, b) : 1);
    });
    txt.classList.toggle('claro', t > 17.45 && t < 20.3);
    ticks.forEach((e, i) => { e.style.transform = `scaleY(${out(seg(t, 9.3 + i * .045, 9.65 + i * .045))})`; });
    bars.forEach((b, i) => { const p = seg(t, IDA[i], i < 3 ? IDA[i + 1] : FIM); b.style.setProperty('--p', (p * 100).toFixed(1) + '%'); b.classList.toggle('on', p > 0); b.setAttribute('aria-current', p > 0 && p < 1 ? 'step' : 'false'); });
    bar.style.opacity = (1 - seg(t, FIM, FIM + .4)) * (el.dataset.mode === 'short' ? 0 : 1);
  }

  /* ---------- música: só pode começar depois de um toque da pessoa ---------- */
  const mus = new Audio(); mus.preload = 'auto';
  fetch('audio/intro.mp3').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { mus.src = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mpeg' })); }).catch(() => { mus.src = 'audio/intro.mp3'; });
  const bs = $('.i-som'), ICO = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/>${on ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  let t = 0, run = false, paused = false, last = 0, raf = 0, mode = 'full', told = false, certo = 0, espera = 0;
  const toca = () => { mus.currentTime = Math.min(t, 31); mus.play().catch(() => { }); };
  function som(on) {
    RC.som = on; bs.innerHTML = ICO(on); bs.setAttribute('aria-label', on ? 'Desligar a música' : 'Ligar a música');
    document.dispatchEvent(new Event('rc:som'));
    if (on && run && mode === 'full') toca(); else if (!on) mus.pause();
  }
  const acerta = () => { if (RC.som && run && mode === 'full' && !paused) toca(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) mus.pause(); else acerta(); });

  /* ---------- leitor ---------- */
  function finish() {
    run = false; cancelAnimationFrame(raf); clearTimeout(espera);
    el.hidden = true; document.documentElement.classList.remove('intro-on');
    try { localStorage.setItem('rc-intro', '1'); sessionStorage.setItem('rc-intro', '1'); } catch (e) { }
    document.documentElement.classList.add('pronto'); document.dispatchEvent(new Event('rc:pronto'));
    if (el.contains(document.activeElement)) document.querySelector('.top .logo').focus({ preventScroll: true });
  }
  function reveal() { if (!told) { told = true; document.documentElement.classList.add('pronto'); } }
  function loop(now) {
    if (!run) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!paused) {
      t += dt * (mode === 'short' ? 1.2 : 1);
      if (mode === 'short' && t > 2.35 && t < POUSA) t = POUSA;
      /* a imagem acerta-se pela música aos poucos; se a diferença for grande, é a música que salta */
      if (RC.som && mode === 'full' && !mus.paused && !mus.seeking) {
        const e = mus.currentTime - t;
        if (Math.abs(e) < .3) t += e * .12; else if (now - certo > 900) { certo = now; mus.currentTime = Math.min(t, 31); }
      }
    }
    draw(Math.min(t, TOTAL)); if (t > TOTAL - .45) reveal(); if (t >= TOTAL) return finish();
    raf = requestAnimationFrame(loop);
  }
  function abre(m) {
    mode = m; t = 0; told = false; el.hidden = false; el.dataset.mode = m;
    document.documentElement.classList.add('intro-on'); document.documentElement.classList.remove('pronto'); window.scrollTo(0, 0); measure();
  }
  function start(which) {
    clearTimeout(espera); const g = $('.i-gate'), de = !g.hidden && g.querySelector('.g-q').getBoundingClientRect(); abre(which); g.hidden = true;
    const w = Math.min(W * .34, 200); porta0 = de && de.width ? { x: de.left, y: de.top, w: de.width } : { x: W / 2 - w / 2, y: H * .42 - w / 2, w };
    paused = false; run = true; draw(0); last = performance.now(); raf = requestAnimationFrame(loop); if (which === 'full') acerta();
  }
  /* antes do filme: um só quadro do logótipo, que é o botão de ligar */
  function porta() {
    abre('full'); const g = $('.i-gate'); g.hidden = false; bar.style.opacity = 0;
    const vai = on => { if (g.dataset.ido) return; g.dataset.ido = 1; if (on) { mus.play().catch(() => { }); } som(on); setTimeout(() => { delete g.dataset.ido; start('full'); }, 60); };
    $('.g-on').onclick = () => vai(true); $('.g-off').onclick = () => vai(false); espera = setTimeout(() => vai(false), 9000);
  }
  const goTo = i => { t = i > 3 ? Math.max(t, 26.7) : i < 0 ? 0 : IDA[i]; acerta(); };
  const now = () => { let k = -1; IDA.forEach((c, i) => { if (t >= c) k = i; }); return k; };
  let held = 0;
  el.addEventListener('pointerdown', e => { if (!run || e.target.closest('button')) return; paused = true; mus.pause(); held = performance.now(); });
  el.addEventListener('pointerup', e => {
    if (!run) return; const ja = paused; paused = false; if (!ja || mode === 'short') return; acerta();
    if (performance.now() - held < 260 && t < FIM) goTo(e.clientX > innerWidth * .33 ? now() + 1 : now() - (t - IDA[Math.max(0, now())] > 1.4 ? 0 : 1));
  });
  el.addEventListener('pointercancel', () => { paused = false; acerta(); });
  $('.i-skip').addEventListener('click', () => goTo(4)); bs.addEventListener('click', () => som(!RC.som)); som(false);
  bars.forEach(b => b.addEventListener('click', () => goTo(+b.dataset.ch)));
  addEventListener('keydown', e => {
    if (!run || mode !== 'full') return;
    if (e.key === 'Escape') goTo(4); if (e.key === 'ArrowRight') goTo(now() + 1); if (e.key === 'ArrowLeft') goTo(now() - 1);
    if (e.key === ' ' && !e.target.closest('button')) { paused = !paused; if (paused) mus.pause(); else acerta(); e.preventDefault(); }
  });
  addEventListener('resize', () => { if (!el.hidden) { measure(); if (!run) draw(0); } });
  RC.intro = { start, som, musica: mus, porta, draw: x => { run = false; $('.i-gate').hidden = true; clearTimeout(espera); measure(); porta0 = porta0 || { x: W / 2 - 90, y: H * .42 - 90, w: 180 }; draw(x); }, TOTAL, el, measure };

  /* primeira visita: filme completo; visitas seguintes: só o logótipo; mesma sessão: nada */
  let visto = null, sessao = null; try { visto = localStorage.getItem('rc-intro'); sessao = sessionStorage.getItem('rc-intro'); } catch (e) { }
  const pedido = /[?&]intro=(\w+)/.exec(location.search);
  if (pedido && pedido[1] === 'nao' || RC.reduced() || (sessao && !pedido) || location.hash.length > 1) finish();
  else if (visto && !pedido) start('short'); else porta();
})();
