/* Intro: a história da empresa em quatro capítulos, um por cada sinal do logótipo.
   Todo o filme é uma função do tempo: draw(t). Dá para pausar, saltar e recuar. */
(function () {
  const M = RC.math, { seg, lerp, out, inOut, back, clamp } = M;
  const N = RC_LOGO.new, O = RC_LOGO.old;
  const CORAL = [238, 102, 122], CYAN = [0, 164, 224], WHITE = [255, 255, 255];
  const BLACK = [35, 31, 32], NAVY = [11, 17, 49];
  const mix = (a, b, p) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], p))).join()})`;

  /* capítulos: início em segundos. Mudar aqui para um ritmo mais lento ou mais rápido */
  const CH = [0, 8.4, 14.4, 20.4], FIM = 26.4, TOTAL = 28, DUO = 4.9;   /* DUO: instante em que entram os sócios */
  const TXT = [
    ['2010', 'Nasce a RC Automação, no Funchal, a 12 de Abril.'],
    ['2010', 'À frente da casa, os dois sócios: Raul Mendonça e Célio Sousa.'],
    ['2021', '31 pessoas na equipa, 750 kW de painéis na Empresa de Cervejas da Madeira e a automação das águas da ARM.'],
    ['2023', 'Os sinais que fechavam o primeiro logótipo passam a ser a marca.'],
    ['2026', 'Contrato com a ARM para o sistema solar da Central Dessalinizadora do Porto Santo.']
  ];
  /* entrada e saída de cada texto */
  const TT = [[1, DUO - .3], [DUO - .3, CH[1] - .55], [CH[1] + .35, CH[2] - .55], [CH[2] + .35, CH[3] - .5], [CH[3] + .35, FIM - .55]];
  const el = document.getElementById('intro');
  if (!el) return;

  /* ---------- palco ---------- */
  const So = .47, ox = x => (x - 990) * So, oy = y => (y - 264) * So;
  const Sn = 4.4, nx = x => (x - 104) * Sn, ny = y => (y - 24.3) * Sn;
  const CX = [73.4, 93.43, 113.53, 133.64], CY = 9.385;
  const o = pts => pts.map(p => [ox(p[0]), oy(p[1])]), w = pts => pts.map(p => [nx(p[0]), ny(p[1])]);
  /* sinais antigos (L > losango cunha) e o sítio onde cada um chega no logótipo actual */
  const SIGNS = [
    { a: o([[1456, 414], [1456, 498]]), b: w([[71.12, 5.09], [71.12, 13.68]]) },
    { a: o([[1456, 498], [1533, 498]]), b: w([[75.68, 13.68], [75.68, 5.09]]) },
    { a: o([[1573, 420], [1655, 459], [1573, 497]]), b: w([[88.96, 5.58], [96.9, 9.41], [88.96, 13.2]]) },
    { a: o([[1770, 420], [1813, 463], [1770, 506], [1727, 463]]), b: w([[113.53, 5.63], [117.29, 9.39], [113.53, 13.15], [109.77, 9.39]]), z: 1 },
    { a: o([[1852, 500], [1890, 422], [1928, 500]]), b: w([[129.99, 13.68], [133.66, 6.0], [137.28, 13.68]]) }
  ];
  const glyphSVG = i => `<svg viewBox="${CX[i] - 8.8} .58 17.6 17.6" aria-hidden="true"><path d="${N.glyphs[i]}"/></svg>`;

  el.innerHTML = `
    <div class="i-cols"><i></i><i></i><i></i><i></i></div>
    <div class="i-duo">${[['raul-mendonca', 2], ['celio-sousa', 3]].map(([n, k]) => `<figure><div class="i-q">${glyphSVG(k)}</div><img src="img/${n}.webp" alt=""></figure>`).join('')}</div>
    <div class="i-ph"><img src="img/ecm.webp" alt=""><span>Empresa de Cervejas da Madeira</span></div>
    <div class="i-ph"><img src="img/bombas.webp" alt=""><span>Estação Elevatória dos Socorridos</span></div>
    <svg class="i-stage" viewBox="-480 -150 960 300" aria-hidden="true">
      <defs><clipPath id="i-clip"><rect x="-480" y="${ny(26.4)}" width="960" height="${18.6 * Sn}"/></clipPath></defs>
      <g class="s-old" transform="scale(${So}) translate(-990 -264)">
        ${O.wires.map(() => `<path class="s-x" fill="none" stroke="rgb(${CORAL})" stroke-width="3"/>`).join('')}
        <rect class="s-box" x="514" y="28" width="1420" height="279" fill="#fff"/>
        ${O.letters.map(d => `<path class="s-ol" d="${d}" fill="rgb(${CORAL})"/>`).join('')}
        ${O.wires.map(() => `<path class="s-w" fill="none" stroke="rgb(${CORAL})" stroke-width="7"/>`).join('')}
        ${O.wires.map(() => `<path class="s-c" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`).join('')}
      </g>
      <g transform="scale(${Sn}) translate(-104 -24.3)">
        ${N.tiles.map(d => `<path class="s-t" d="${d}"/>`).join('')}
        ${N.glyphs.map(d => `<path class="s-g" d="${d}" fill="#fff"/>`).join('')}</g>
      ${SIGNS.map(s => `<path class="s-s" fill="none" stroke-linejoin="miter"/>`).join('')}
      <g clip-path="url(#i-clip)"><g transform="scale(${Sn}) translate(-104 -24.3)">
        <path class="s-n" d="${N.R}" fill="rgb(${CYAN})"/><path class="s-n" d="${N.C}" fill="rgb(${CYAN})"/>
        ${N.letters.map(d => `<path class="s-n s-ink" d="${d}"/>`).join('')}</g></g>
      <g transform="scale(${Sn}) translate(-104 -24.3)" fill="rgb(${CYAN})"><path class="s-b" d="${N.til}"/><path class="s-b" d="${N.ced}"/></g>
    </svg>
    <div class="i-ph"><img src="img/promenade.webp" alt=""><span>Hotel Pestana Promenade, 228 kW</span></div>
    <div class="i-short"></div>
    <div class="i-text">${TXT.map((c, i) => `<div class="i-c"><b><span>${c[0]}</span></b><p>${i === 2 ? `<span class="i-31" aria-hidden="true">${'<i></i>'.repeat(31)}</span>` : ''}${c[1]}</p></div>`).join('')}</div>
    <div class="i-bar">${TXT.slice(0, 4).map((c, i) => `<button type="button" data-ch="${i}" aria-label="Capítulo ${i + 1}: ${['2010', '2021', '2023', '2026'][i]}">${glyphSVG(i)}</button>`).join('')}
      <button type="button" class="i-som" aria-label="Ligar a música"></button><button type="button" class="i-skip">Saltar intro</button></div>
    <div class="i-gate" hidden><button type="button" class="g-on"><svg viewBox="0 0 400 120" aria-hidden="true"><path class="g-l" d="M-2000 60H168"/><path class="g-r" d="M232 60H2400"/><path class="g-a" d="M168 14V106"/><path class="g-b" d="M232 14V106"/><path class="g-c" d="M168 60H232"/></svg><b>Ligar</b><span>com música</span></button><button type="button" class="g-off">Ver sem som</button></div>`;

  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
  const cols = $$('.i-cols i'), ph = $$('.i-ph'), stage = $('.i-stage'), chs = $$('.i-c'), duo = $$('.i-duo figure'), bars = $$('.i-bar [data-ch]');
  const wires = $$('.s-w'), ext = $$('.s-x'), cur = $$('.s-c'), ol = $$('.s-ol'), box = $('.s-box'), tiles = $$('.s-t'), gl = $$('.s-g');
  const signs = $$('.s-s'), nl = $$('.s-n'), inkEls = $$('.s-ink'), nb = $$('.s-b'), ticks = $$('.i-31 i');
  const poly = (pts, z) => 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + (z ? 'Z' : '');
  const show = (e, v) => { e.style.visibility = v ? 'visible' : 'hidden'; };

  /* posição do logótipo no cabeçalho, para o voo final */
  let home = null;
  function measure() {
    const h = document.querySelector('.top .logo svg');
    home = h ? h.getBoundingClientRect() : null;
  }
  function fly(node, p, unitsW, unitsH, boxW) {
    /* node ocupa boxW unidades de largura; o logótipo ocupa unitsW x unitsH, centrado */
    if (!home) { node.style.opacity = 1 - p; return; }
    node.style.transform = '';
    const r = node.getBoundingClientRect(), k = r.width / boxW;
    const s = lerp(1, home.width / (unitsW * k), p);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = (home.left + home.width / 2 - cx) * p, dy = (home.top + home.height / 2 - cy) * p;
    node.style.transform = `translate(${dx}px,${dy}px) scale(${s})`;
  }
  const inkTarget = () => {
    const c = getComputedStyle(document.documentElement).getPropertyValue('--logo').trim();
    const m = c.match(/^#(..)(..)(..)$/); return m ? [1, 2, 3].map(i => parseInt(m[i], 16)) : WHITE;
  };
  let INK = WHITE;

  /* ---------- o filme ---------- */
  function draw(t) {
    const m0 = CH[2] + 1.5;                                   /* começa a transformação */
    const again = t >= CH[2] - .7;                            /* o logo antigo volta */
    const bg = mix(BLACK, NAVY, inOut(seg(t, m0, m0 + 1.8)));
    const lift = i => inOut(seg(t, FIM + .55 + i * .1, FIM + 1.3 + i * .1));
    cols.forEach((c, i) => { c.style.background = bg; c.style.transform = `translateY(${-101 * lift(i)}%)`; });

    /* fios */
    const kill = inOut(seg(t, m0, m0 + .9));
    O.wires.forEach((v, i) => {
      const p = again ? 1 : out(seg(t, .25 + i * .07, .95 + i * .07));
      const y1 = lerp(28, 290, kill), y2 = lerp(lerp(28, v[1], p), 290, kill);
      wires[i].setAttribute('d', `M${v[0]} ${y1}V${y2 + .01}`);
      wires[i].style.opacity = p > 0 && kill < .98 ? 1 : 0;
      /* os fios vêm do topo do ecrã e seguem até ao fundo */
      const far = again ? 1 : inOut(seg(t, .1 + i * .06, 1.3 + i * .06));
      ext[i].setAttribute('d', `M${v[0]} -2400V${lerp(-2400, 2600, far)}`); ext[i].style.opacity = .22 * (1 - kill);
      const q = again ? 0 : seg(t, 3.1 + i * .05, 3.9 + i * .05), y = lerp(28, v[1], q);
      cur[i].style.opacity = q > 0 && q < 1 ? .95 : 0;
      cur[i].setAttribute('d', `M${v[0]} ${Math.max(28, y - 46)}V${y}`);
    });
    const bx = again ? 1 : inOut(seg(t, 1.05, 1.85));
    box.setAttribute('width', 1420 * bx);
    box.setAttribute('height', 279 * (1 - kill)); box.setAttribute('y', 28 + 279 * kill);
    ol.forEach((e, i) => {
      const p = again ? 1 : back(seg(t, 1.35 + i * .07, 1.8 + i * .07)), k = inOut(seg(t, m0 + i * .04, m0 + .5 + i * .04));
      e.setAttribute('transform', `translate(0 ${(1 - p) * -60 + k * 90})`);
      e.style.opacity = clamp(p * 1.4) * (1 - k);
    });

    /* sinais: desenham-se, acendem, e depois viajam */
    const mv = inOut(seg(t, m0 + .35, m0 + 1.6)), exact = t >= m0 + 1.75;
    SIGNS.forEach((s, i) => {
      const p = again ? 1 : seg(t, 2.3 + i * .16, 2.75 + i * .16);
      const flash = again ? 0 : Math.sin(Math.PI * seg(t, 3.75 + i * .09, 4.25 + i * .09));
      const pts = s.a.map((q, j) => {
        /* a passagem faz um arco, em vez de uma recta */
        const e = s.b[j], bend = Math.sin(Math.PI * mv) * (18 + i * 9);
        return [lerp(q[0], e[0], mv), lerp(q[1], e[1], mv) - bend];
      });
      const g = signs[i];
      g.setAttribute('d', poly(pts, s.z)); g.setAttribute('pathLength', 1);
      g.style.strokeDasharray = p < 1 ? `${p} 2` : 'none';
      g.style.stroke = mix(CORAL, WHITE, Math.max(mv, flash)); g.style.strokeWidth = lerp(3.3, 3.9, mv);
      g.style.opacity = p > 0 && !exact ? 1 : 0;
    });
    tiles.forEach((e, i) => {
      const p = back(seg(t, m0 + .95 + i * .12, m0 + 1.5 + i * .12));
      e.setAttribute('transform', `translate(${CX[i]} ${CY}) scale(${Math.max(.0001, p)}) translate(${-CX[i]} ${-CY})`);
      e.setAttribute('fill', mix(CORAL, CYAN, seg(t, m0 + 1.2 + i * .12, m0 + 1.8 + i * .12)));
    });
    gl.forEach(e => { e.style.opacity = exact ? 1 : 0; });
    nl.forEach((e, i) => e.setAttribute('transform', `translate(0 ${(1 - out(seg(t, m0 + .8 + i * .06, m0 + 1.45 + i * .06))) * 20})`));
    const bp = out(seg(t, m0 + 1.7, m0 + 2.2));
    nb.forEach((e, i) => { e.setAttribute('transform', `translate(${(1 - bp) * (i ? -26 : 26)} 0)`); e.style.opacity = bp; });

    /* fotografias: divisa, losango e cunha */
    const e1 = lerp(-32, 104, inOut(seg(t, CH[1] - .35, CH[1] + .75))), e2 = lerp(-32, 104, inOut(seg(t, CH[1] + 2.9, CH[1] + 3.9)));
    const chev = x => `polygon(-1% 0,${x}% 0,${x + 28}% 50%,${x}% 100%,-1% 100%)`;
    const iris = lerp(150, 0, inOut(seg(t, CH[2] - .6, CH[2] + .35)));
    const zoom = (i, a, b) => ph[i].firstElementChild.style.transform = `scale(${lerp(1.14, 1.02, seg(t, a, b))})`;
    ph[0].style.clipPath = chev(e1); show(ph[0], t > CH[1] - .35 && t < CH[1] + 3.95); zoom(0, CH[1] - .3, CH[1] + 4);
    ph[1].style.clipPath = t < CH[2] - .6 ? chev(e2) : `polygon(50% ${50 - iris}%,${50 + iris}% 50%,50% ${50 + iris}%,${50 - iris}% 50%)`;
    show(ph[1], t > CH[1] + 2.9 && iris > 0); zoom(1, CH[1] + 2.9, CH[2] + .3);
    /* os sócios, em dois quadros como os do logótipo */
    const dt = DUO - .1, out1 = CH[1] + .9;
    duo.forEach((f, i) => {
      const p = back(seg(t, dt + i * .14, dt + .6 + i * .14));
      show(f, p > 0 && t < out1);
      const z = seg(t, dt, dt + 3.8), up = out(seg(t, dt + .2 + i * .14, dt + 1 + i * .14));
      f.firstElementChild.style.transform = `scale(${Math.max(.001, p)})`;
      f.querySelector('svg').style.transform = `rotate(${i ? 0 : z * 90}deg) scale(${1 + z * .22})`;
      f.lastElementChild.style.transform = `translateY(${(1 - up) * 100}%) scale(${lerp(1, 1.05, z)})`;
    });
    stage.style.opacity = t < out1 ? 1 - seg(t, DUO - .4, DUO) : seg(t, CH[2] - .15, CH[2] + .3);
    const wd = inOut(seg(t, CH[3] - .35, CH[3] + .9)), gone = inOut(seg(t, FIM - .5, FIM + .15));
    ph[2].style.clipPath = gone > 0 ? `polygon(50% ${lerp(-160, 100, gone)}%,${lerp(190, 50, gone)}% 100%,${lerp(-90, 50, gone)}% 100%)`
      : `polygon(50% ${lerp(100, -160, wd)}%,${lerp(50, 190, wd)}% 100%,${lerp(50, -90, wd)}% 100%)`;
    show(ph[2], wd > 0 && gone < 1); zoom(2, CH[3] - .3, FIM);

    /* texto */
    chs.forEach((c, i) => {
      const [a, z] = TT[i];
      const p = out(seg(t, a, a + .6)), q = inOut(seg(t, z, z + .4)), on = i === 0 ? p > 0 && t < DUO + .1 : i === 1 ? t >= DUO + .1 && q < 1 : p > 0 && q < 1;
      show(c, on); if (!on) return;
      const y = i === 0 ? (1 - p) * 105 : i === 1 ? -q * 105 : (1 - p) * 105 - q * 105;
      c.querySelector('b span').style.transform = `translateY(${y}%)`;
      const s = c.querySelector('p'); s.style.opacity = out(seg(t, a + .25, a + .8)) * (1 - q);
    });
    ticks.forEach((k, i) => { k.style.transform = `scaleY(${out(seg(t, CH[1] + .7 + i * .045, CH[1] + 1.05 + i * .045))})`; });
    bars.forEach((b, i) => {
      const p = seg(t, CH[i], i < 3 ? CH[i + 1] : FIM);
      b.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      b.setAttribute('aria-current', p > 0 && p < 1 ? 'step' : 'false');
    });
    const end = seg(t, FIM, FIM + .3);
    $('.i-text').style.opacity = 1 - end; $('.i-bar').style.opacity = 1 - end;

    /* voo até ao cabeçalho */
    const f = inOut(seg(t, FIM + .4, TOTAL - .15));
    if (f > 0) fly(stage, f, 208 * Sn, 50 * Sn, 960); else stage.style.transform = '';
    const ink = mix(WHITE, INK, seg(t, FIM + .8, TOTAL - .3));
    inkEls.forEach(e => { e.setAttribute('fill', ink); });
  }

  /* ---------- leitor ---------- */
  /* ---------- música: só pode começar depois de um toque da pessoa ---------- */
  const mus = new Audio(); mus.preload = 'auto';
  /* em memória, para se poder saltar de capítulo em qualquer alojamento */
  fetch('audio/intro.mp3').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { mus.src = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mpeg' })); }).catch(() => { mus.src = 'audio/intro.mp3'; });
  let certo = 0;
  const bs = $('.i-som'), ICO = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/>${on ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  function som(on) {
    RC.som = on; bs.innerHTML = ICO(on); bs.setAttribute('aria-label', on ? 'Desligar a música' : 'Ligar a música');
    document.dispatchEvent(new Event('rc:som'));
    if (on && run && mode === 'full') { mus.currentTime = Math.min(t, 31); mus.play().catch(() => { }); } else if (!on) mus.pause();
  }
  const acerta = () => { if (RC.som && run && mode === 'full') { mus.currentTime = Math.min(t, 31); if (!paused) mus.play().catch(() => { }); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) mus.pause(); else acerta(); });

  let t = 0, run = false, paused = false, last = 0, raf = 0, mode = 'full', short = null;
  function finish() {
    run = false; cancelAnimationFrame(raf);
    el.hidden = true; document.documentElement.classList.remove('intro-on');
    try { localStorage.setItem('rc-intro', '1'); sessionStorage.setItem('rc-intro', '1'); } catch (e) { }
    document.dispatchEvent(new Event('rc:pronto'));
    if (el.contains(document.activeElement)) document.querySelector('.top .logo').focus({ preventScroll: true });
  }
  let told = false;
  function reveal() { if (!told) { told = true; document.dispatchEvent(new Event('rc:abrir')); } }
  function loop(now) {
    if (!run) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!paused) {
      t += dt;
      /* a imagem acerta-se pela música aos poucos; se a diferença for grande, é a música que salta */
      if (RC.som && mode === 'full' && !mus.paused && !mus.seeking) {
        const e = mus.currentTime - t;
        if (Math.abs(e) < .3) t += e * .12; else if (now - certo > 900) { certo = now; mus.currentTime = Math.min(t, 31); }
      }
    }
    if (mode === 'full') {
      draw(Math.min(t, TOTAL)); if (t > FIM + .7) reveal(); if (t >= TOTAL) return finish();
    } else {
      drawShort(t); if (t > 2.2) reveal(); if (t >= 3.05) return finish();
    }
    raf = requestAnimationFrame(loop);
  }
  function drawShort(s) {
    short.render(Math.min(s * 1.25, RC.DUR));
    cols.forEach((c, i) => { c.style.background = `rgb(${NAVY})`; c.style.transform = `translateY(${-101 * inOut(seg(s, 2.05 + i * .08, 2.75 + i * .08))}%)`; });
    const f = inOut(seg(s, 1.95, 2.95)), h = $('.i-short');
    if (f > 0) fly(h, f, 208, 50, 208);
    h.style.setProperty('--logo', mix(WHITE, INK, seg(s, 2.3, 2.9)));
  }
  function start(which) {
    clearTimeout(espera); $('.i-gate').hidden = true; el.classList.remove('g-fecha'); mode = which; t = 0; paused = false; told = false; run = true;
    window.scrollTo(0, 0); INK = inkTarget();
    el.hidden = false; el.dataset.mode = which; document.documentElement.classList.add('intro-on');
    measure();
    if (which === 'short') { short = short || RC.logo($('.i-short')); drawShort(0); } else { stage.style.transform = ''; draw(0); }
    last = performance.now(); raf = requestAnimationFrame(loop);
    if (which === 'full') acerta();
  }
  /* antes do filme: o contacto aberto, que se fecha ao toque */
  let espera = 0;
  function porta() {
    mode = 'full'; t = 0; el.hidden = false; el.dataset.mode = 'full'; document.documentElement.classList.add('intro-on'); draw(0);
    const g = $('.i-gate'); g.hidden = false;
    const vai = on => { clearTimeout(espera); if (g.dataset.ido) return; g.dataset.ido = 1; el.classList.add('g-fecha'); if (on) { mus.currentTime = 0; mus.volume = 0; mus.play().then(() => { mus.pause(); mus.volume = 1; }, () => { mus.volume = 1; }); } som(on); setTimeout(() => { delete g.dataset.ido; start('full'); }, 620); };
    $('.g-on').onclick = () => vai(true); $('.g-off').onclick = () => vai(false);
    espera = setTimeout(() => vai(false), 9000);
  }
  const goTo = i => { if (i > 3) t = Math.max(t, FIM); else t = i <= 0 ? 0 : CH[i] - .3; acerta(); };
  const now = () => { let k = 0; CH.forEach((c, i) => { if (t >= c - .31) k = i; }); return k; };

  let held = 0;
  el.addEventListener('pointerdown', e => { if (!run || e.target.closest('button')) return; paused = true; mus.pause(); held = performance.now(); });
  el.addEventListener('pointerup', e => {
    if (!run) return;
    if (e.target.closest('button') || mode === 'short') { paused = false; return; }
    paused = false; acerta();
    if (performance.now() - held < 260 && t < FIM) goTo(e.clientX > innerWidth * .33 ? now() + 1 : now() - (t - CH[now()] > 1.2 ? 0 : 1));
  });
  el.addEventListener('pointercancel', () => { paused = false; });
  $('.i-skip').addEventListener('click', () => goTo(4));
  bs.addEventListener('click', () => som(!RC.som)); som(false);
  bars.forEach(b => b.addEventListener('click', () => goTo(+b.dataset.ch)));
  addEventListener('keydown', e => {
    if (!run || mode !== 'full') return;
    if (e.key === 'Escape') goTo(4);
    if (e.key === 'ArrowRight') goTo(now() + 1);
    if (e.key === 'ArrowLeft') goTo(now() - 1);
    if (e.key === ' ' && !e.target.closest('button')) { paused = !paused; if (paused) mus.pause(); else acerta(); e.preventDefault(); }
  });
  addEventListener('resize', () => { if (run) measure(); });

  RC.intro = { start, som, musica: mus, porta, draw: x => { run = false; draw(x); }, TOTAL, CH, FIM, el, measure };

  /* primeira visita: filme completo; visitas seguintes: só o logótipo; mesma sessão: nada */
  let visto = null, sessao = null;
  try { visto = localStorage.getItem('rc-intro'); sessao = sessionStorage.getItem('rc-intro'); } catch (e) { }
  const pedido = /[?&]intro=(\w+)/.exec(location.search);
  if (pedido && pedido[1] === 'nao' || RC.reduced() || (sessao && !pedido) || location.hash.length > 1) finish();
  else if (visto && !pedido) start('short'); else porta();
})();
