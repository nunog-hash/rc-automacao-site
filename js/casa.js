/* Casa inteligente: uma simulação simples de um dia, com painéis, bateria e consumos. */
(function () {
  const $ = s => document.querySelector(s), { lerp, clamp, seg } = RC.math;
  const cena = $('#cs-cena'), hora = $('#cs-hora'), sec = $('#casa');
  const TOG = [['luz', 'Luzes'], ['est', 'Estores fechados'], ['ac', 'Ar condicionado'], ['pis', 'Piscina'], ['reg', 'Rega']];
  const CEN = [
    ['Acordar', 430, { luz: 1, est: 0, ac: 0, pis: 0, reg: 1 }],
    ['Sair de casa', 560, { luz: 0, est: 1, ac: 0, pis: 1, reg: 0 }],
    ['Chegar a casa', 1110, { luz: 1, est: 0, ac: 1, pis: 1, reg: 0 }],
    ['Boa noite', 1410, { luz: 0, est: 1, ac: 0, pis: 0, reg: 0 }]
  ];
  let S = { ...CEN[2][2] }, min = 1110, ci = 2;

  /* ---- energia ---- */
  const sol = h => Math.pow(Math.max(0, Math.sin((h - 7) / 12 * Math.PI)), 1.25) * 5.4;
  const gasto = () => .35 + S.luz * .3 + S.ac * 1.5 + S.pis * .9 + S.reg * .25;
  const CAP = 13.5;
  function dia() {
    /* bateria ao longo do dia, partindo do que sobrou da véspera */
    let b = 4.5; const r = [];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 288; i++) {
      const s = sol(i / 12), g = gasto(), n = s - g;
      let c = n > 0 ? Math.min(n, 5, (CAP - b) * 12) : -Math.min(-n, 5, Math.max(0, b - .7) * 12);
      if (k) r.push({ s, g, b, c, rede: g + c - s });
      b += c / 12;
    }
    return r;
  }
  let D = dia();

  /* ---- céu ---- */
  const SKY = [[0, '070B22', '17224F'], [5.6, '141A48', '33407F'], [7, '3E4A8C', 'F0A27E'], [8.6, '1470B4', 'A9DCF2'], [13, '0A67AC', '8FD3F0'], [17.4, '1565A6', 'CFE0DC'], [18.9, '3B3673', 'F0875F'], [20.2, '151B4B', '5A4178'], [22, '070B22', '17224F'], [24, '070B22', '17224F']];
  const hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => `rgb(${hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], p)))})`;
  const sky = (h, k) => { let i = SKY.findIndex(s => s[0] > h); i = i < 1 ? SKY.length - 1 : i; const a = SKY[i - 1], b = SKY[i]; return mix(a[k], b[k], seg(h, a[0], b[0])); };

  /* ---- desenho ---- */
  let st = ''; for (let i = 0, a = 7; i < 90; i++) { a = (a * 16807) % 2147483647; const x = a % 1600; a = (a * 16807) % 2147483647; const y = a % 420; if ((x < 700 && y < 250) || (x > 1030 && y < 230)) continue; st += `<circle cx="${x}" cy="${y}" r="${(1 + a % 3 * .5).toFixed(1)}"/>`; }
  const win = (x, y, w, h, k) => `<rect class="vid" x="${x}" y="${y}" width="${w}" height="${h}"/><rect class="luz" x="${x}" y="${y}" width="${w}" height="${h}"/><rect class="est" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#lam)" data-h="${h}" /><path d="M${x} ${y}h${w}v${h}h${-w}Z${k ? `M${x + w / 2} ${y}v${h}` : ''}" fill="none" stroke="#1A2138" stroke-width="5"/>`;
  cena.innerHTML = `<svg viewBox="0 0 1600 760" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Moradia junto ao mar com painéis solares, bateria e piscina">
    <defs><pattern id="lam" width="20" height="11" patternUnits="userSpaceOnUse"><rect width="20" height="11" fill="#C9CEDB"/><rect y="8.5" width="20" height="2.5" fill="#8E96AC"/></pattern>
      <radialGradient id="glo"><stop offset="0" stop-color="#FFE3A6" stop-opacity=".75"/><stop offset="1" stop-color="#FFE3A6" stop-opacity="0"/></radialGradient></defs>
        <g class="est-n" fill="#fff">${st}</g>
    <circle class="sol" r="34" fill="#FFF3D0"/><path class="lua" d="M0-24A24 24 0 1 0 22 10 19 19 0 0 1 0-24Z" fill="#E8EDFF"/>
    <g class="amb">
      <rect class="mar" y="428" width="1600" height="120" fill="#1D6E9E"/><path d="M0 446H1600M160 466H560M900 462H1500M60 490H420" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>
      <path d="M0 250L90 226 190 270 262 262 356 340 410 352 470 420 520 440H0Z" fill="#2C5A4C"/><path d="M0 330L120 318 230 372 300 380 380 440H0Z" fill="#3B7059"/>
      <path d="M1600 210L1510 236 1430 226 1330 300 1268 318 1200 392 1130 440H1600Z" fill="#2C5A4C"/><path d="M1600 320L1480 330 1390 392 1300 440H1600Z" fill="#3B7059"/>
      <path d="M0 440H1600V760H0Z" fill="#4C8A5B"/><path d="M0 440H1600V470H0Z" fill="#3B7059"/>
      <path d="M380 612H1240L1330 760H290Z" fill="#CFC8BB"/>
      <path d="M1196 300V612M1172 326H1220M1178 350H1214" stroke="#4A4F5E" stroke-width="9"/>
      <path d="M560 412L720 262 880 412V612H560Z" fill="#F4F3EF"/><path d="M880 428H1090V612H880Z" fill="#E4E2DB"/>
      <path d="M534 424L720 248 906 424 890 440 720 280 550 440Z" fill="#2A3150"/><path d="M872 416H1106V434H872Z" fill="#2A3150"/>
      <path d="M700 612V466H740V612Z" fill="#8A5A3B" class="porta"/>
      <path d="M560 432H556V612H568V432ZM884 612H872V432H884Z" fill="#2A3150"/>
      <path d="M722 342m-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0" fill="#7FB4CF"/>
      <g fill="#6FA7C6">${win(588, 474, 92, 96, 1)}${win(764, 474, 88, 96, 1)}${win(908, 462, 118, 122, 1)}</g>
      <path d="M735 251L748 239 903 386 890 398Z" fill="#122A63" stroke="#DCE6F2" stroke-width="3"/><path d="M774 288L787 276M813 325L826 313M851 361L864 349M742 245L896 392" stroke="#DCE6F2" stroke-width="2"/>
      <rect x="1046" y="500" width="34" height="84" rx="5" fill="#fff" stroke="#B9BFCB" stroke-width="2"/>
      <rect x="900" y="438" width="70" height="17" rx="3" fill="#fff"/>
      <path d="M430 650H760L786 728H384Z" fill="#F4F3EF"/><path class="agua" d="M446 660H748L768 718H404Z" fill="#2FA6CF"/>
      <path d="M1120 640C1130 600 1170 600 1180 640ZM1220 660C1232 610 1282 610 1294 660ZM300 640C312 596 356 596 368 640Z" fill="#2F6B47"/>
    </g>
    <rect class="noite" y="428" width="1600" height="332" fill="#0A1030"/><path class="noite" d="M0 250L90 226 190 270 262 262 356 340 410 352 470 420 480 428H0ZM1600 210L1510 236 1430 226 1330 300 1268 318 1200 392 1150 428H1600ZM534 424L720 248 906 424V428H534ZM872 416H1106V428H872Z" fill="#0A1030"/>
    <g class="acesa"><ellipse cx="634" cy="540" rx="150" ry="110" fill="url(#glo)"/><ellipse cx="808" cy="540" rx="150" ry="110" fill="url(#glo)"/><ellipse cx="967" cy="540" rx="170" ry="120" fill="url(#glo)"/></g>
    <g class="vis">${win(588, 474, 92, 96, 1)}${win(764, 474, 88, 96, 1)}${win(908, 462, 118, 122, 1)}</g>
    <path class="agua-l" d="M446 660H748L768 718H404Z" fill="#53E0FF"/>
    <g class="ar" fill="none" stroke="#BDEBFF" stroke-width="4" stroke-linecap="round"><path d="M912 464q8 10 0 20M935 464q8 10 0 20M958 464q8 10 0 20"/></g>
    <g class="rega" fill="none" stroke="#D6F3FF" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"><path d="M1150 690Q1110 610 1060 690M1150 690Q1150 590 1150 640M1150 690Q1190 610 1246 690M1150 690Q1130 630 1090 700M1150 690Q1174 630 1216 700"/></g>
    <rect x="1053" y="508" width="20" height="68" rx="3" fill="#D4DAE6"/><rect class="niv" x="1053" width="20" rx="2" fill="#17B26A"/>
    <g fill="none" stroke-width="6" stroke-linecap="round"><path class="fx f-s" d="M900 392L1062 428V494"/><path class="fx f-b" d="M1040 545H1000V596H800V576"/><path class="fx f-r" d="M1196 420L1086 520"/></g>
  </svg>`;
  const q = s => cena.querySelector(s), qa = s => [...cena.querySelectorAll(s)];
  const E = { stars: q('.est-n'), sol: q('.sol'), lua: q('.lua'), noite: qa('.noite'), niv: q('.niv'), fs: q('.f-s'), fb: q('.f-b'), fr: q('.f-r') };

  const kw = v => v.toFixed(1).replace('.', ',') + ' kW';
  $('#cs-r').innerHTML = ['Painéis', 'Casa', 'Bateria', 'Rede'].map(n => `<div><dt>${n}</dt><dd></dd></div>`).join('');
  const rd = [...document.querySelectorAll('#cs-r dd')], rt = document.querySelectorAll('#cs-r dt');
  $('#cs-cen').innerHTML = CEN.map((c, i) => `<button type="button" data-i="${i}">${c[0]}</button>`).join('');
  $('#cs-tog').innerHTML = TOG.map(([k, n]) => `<button type="button" role="switch" data-k="${k}"><i></i>${n}</button>`).join('');
  const cb = [...document.querySelectorAll('#cs-cen button')], tb = [...document.querySelectorAll('#cs-tog button')];

  const flow = (el, v, rev) => { el.style.opacity = Math.abs(v) > .05 ? 1 : 0; el.style.animationDuration = clamp(1.7 - Math.abs(v) * .28).toFixed(2) + .25 + 's'; el.style.animationDirection = rev ? 'reverse' : 'normal'; };
  function draw() {
    const h = min / 60, x = D[Math.min(287, Math.floor(min / 5))], n = 1 - seg(h, 6.2, 8) + seg(h, 18, 20);
    const a = sky(h, 1), b = sky(h, 2);
    sec.style.setProperty('--ceu', a); sec.style.setProperty('--hor', b);
    E.stars.style.opacity = clamp(n * 1.4 - .4);
    const p = (h - 7) / 12; E.sol.setAttribute('cx', lerp(250, 1350, p)); E.sol.setAttribute('cy', 440 - Math.sin(clamp(p) * Math.PI) * 330 + (p < 0 || p > 1 ? 80 : 0));
    const m = ((h + 24 - 18.5) % 24) / 13; E.lua.setAttribute('transform', `translate(${lerp(260, 1330, m)} ${300 - Math.sin(clamp(m) * Math.PI) * 200})`); E.lua.style.opacity = clamp(n);
    E.noite.forEach(e => { e.style.opacity = n * .66; });
    sec.style.setProperty('--n', n.toFixed(2));
    TOG.forEach(([k], i) => { cena.classList.toggle('on-' + k, !!S[k]); tb[i].setAttribute('aria-checked', !!S[k]); });
    const f = x.b / CAP; E.niv.setAttribute('height', 64 * f); E.niv.setAttribute('y', 574 - 64 * f);
    flow(E.fs, x.s); flow(E.fb, x.c < 0 ? -x.c : x.g, false); flow(E.fr, x.rede, x.rede < 0);
    rd[0].textContent = kw(x.s); rd[1].textContent = kw(x.g); rd[2].textContent = Math.round(f * 100) + ' %';
    rt[2].textContent = x.c > .05 ? 'Bateria a carregar' : x.c < -.05 ? 'Bateria a alimentar' : 'Bateria';
    rt[3].textContent = x.rede > .05 ? 'A comprar à rede' : x.rede < -.05 ? 'A entregar à rede' : 'Rede'; rd[3].textContent = kw(Math.abs(x.rede) < .05 ? 0 : Math.abs(x.rede));
    const t = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(min % 60)).padStart(2, '0')}`;
    $('#cs-out').textContent = t; hora.value = min; hora.setAttribute('aria-valuetext', t); hora.style.setProperty('--v', min / 1439);
    cb.forEach((c, i) => c.setAttribute('aria-pressed', i === ci));
  }

  /* ---- o dia a correr ---- */
  let play = false, vis = false, raf = 0, last = 0;
  const pb = $('#cs-play');
  const setPlay = v => { play = v; pb.setAttribute('aria-label', v ? 'Pausar o dia' : 'Correr o dia'); pb.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${v ? 'M7 5h3.4v14H7ZM13.6 5H17v14h-3.4Z' : 'M7 4.5 19 12 7 19.5Z'}"/></svg>`; cancelAnimationFrame(raf); if (v && vis) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function tick(now) {
    if (!play || !vis) return;
    const dt = Math.min(60, now - last); last = now; min += dt / 1000 * 62;
    if (min >= 1440) min -= 1440;
    /* ao correr sozinho, os cenários entram à sua hora */
    const k = min < 430 ? 3 : min < 560 ? 0 : min < 1110 ? 1 : min < 1410 ? 2 : 3;
    if (k !== ci) { ci = k; S = { ...CEN[k][2] }; D = dia(); }
    draw(); raf = requestAnimationFrame(tick);
  }
  const vio = new IntersectionObserver(es => { vis = es[0].isIntersecting; cena.classList.toggle('viva', vis); if (vis && play) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } }, { threshold: .15 });
  vio.observe(cena);
  pb.addEventListener('click', () => setPlay(!play));
  hora.addEventListener('input', () => { setPlay(false); min = +hora.value; draw(); });
  cb.forEach((b, i) => b.addEventListener('click', () => {
    setPlay(false); ci = i; S = { ...CEN[i][2] }; D = dia();
    const a = min, z = CEN[i][1], t0 = performance.now();
    if (RC.reduced()) { min = z; return draw(); }
    (function f(now) { const p = seg(now - t0, 0, 900); min = lerp(a, z, RC.math.inOut(p)); if (!play) { draw(); if (p < 1) requestAnimationFrame(f); } })(t0);
  }));
  tb.forEach(b => b.addEventListener('click', () => { setPlay(false); const k = b.dataset.k; S[k] = S[k] ? 0 : 1; ci = -1; D = dia(); draw(); }));
  /* o céu vai do topo da secção até à linha do mar */
  const mar = q('.mar'), hy = () => sec.style.setProperty('--hy', (mar.getBoundingClientRect().top - sec.getBoundingClientRect().top) + 'px');
  new ResizeObserver(hy).observe(sec); hy();
  setPlay(!RC.reduced()); draw();
  RC.casa = { set: (m, s) => { setPlay(false); min = m; if (s) S = { ...S, ...s }; D = dia(); draw(); }, dia: () => D };
})();
