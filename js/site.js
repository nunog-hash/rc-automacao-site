(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, reduced = RC.reduced();
  const vt = fn => (document.startViewTransition && !reduced) ? document.startViewTransition(fn) : (fn(), null);
  const seen = (el, fn, th = .25) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(e.target); } }), { threshold: th });
    io.observe(el);
  };

  /* ---------- logótipo ---------- */
  const head = $('.top .logo'), lg = RC.logo(head);
  head.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') lg.play(); });
  const foot = RC.logo($('#pe-l'));
  seen($('#pe-l'), () => foot.play(), .4);
  /* palavra do logótipo, a toda a largura do topo */
  { const N = RC_LOGO.new; $('#wm').innerHTML = `<svg viewBox="1 23.6 206 24.7" aria-hidden="true">${[N.R, N.C, N.til, N.ced].map(d => `<path class="rc-a" d="${d}"/>`).join('')}${N.letters.map(d => `<path class="rc-t" d="${d}"/>`).join('')}</svg>`; }

  /* ---------- tema ---------- */
  const tb = $('#tema');
  const dark = () => root.dataset.theme === 'dark';
  function paintTheme() {
    tb.setAttribute('aria-label', dark() ? 'Mudar para tema claro' : 'Mudar para tema escuro');
    $('meta[name=theme-color]').content = dark() ? '#0B1131' : '#FFFFFF';
  }
  tb.addEventListener('click', () => {
    const r = tb.getBoundingClientRect();
    root.style.setProperty('--vx', r.left + r.width / 2 + 'px'); root.style.setProperty('--vy', r.top + r.height / 2 + 'px');
    root.classList.add('vt-tema');
    const go = () => { root.dataset.theme = dark() ? 'light' : 'dark'; paintTheme(); };
    const v = vt(go);
    (v ? v.finished : Promise.resolve()).finally(() => root.classList.remove('vt-tema'));
    try { localStorage.setItem('rc-tema', root.dataset.theme); } catch (e) { }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    let own = null; try { own = localStorage.getItem('rc-tema'); } catch (x) { }
    if (!own) { root.dataset.theme = e.matches ? 'dark' : 'light'; paintTheme(); }
  });
  new MutationObserver(paintTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  paintTheme();

  /* ---------- aberto ou fechado, à hora da Madeira ---------- */
  function estado() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Atlantic/Madeira', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const dia = `${p.year}-${p.month}-${p.day}`, m = +p.hour * 60 + +p.minute, util = !['Sat', 'Sun'].includes(p.weekday);
    const f = RC.CONFIG.fechos.find(x => dia >= x.de && dia <= x.ate);
    let on = false, t;
    if (f) t = f.texto;
    else if (util && m >= 480 && m < 780) { on = true; t = 'Aberto agora, até às 13:00'; }
    else if (util && m >= 840 && m < 1080) { on = true; t = 'Aberto agora, até às 18:00'; }
    else if (util && m < 480) t = 'Fechado. Abre hoje às 08:00';
    else if (util && m < 840) t = 'Pausa de almoço. Reabre às 14:00';
    else t = ['Fri', 'Sat', 'Sun'].includes(p.weekday) ? 'Fechado. Abre segunda-feira às 08:00' : 'Fechado. Abre amanhã às 08:00';
    $$('[data-estado]').forEach(e => { e.textContent = t; e.dataset.on = on; });
  }
  estado(); setInterval(estado, 60000);

  /* ---------- quadros do topo: os do logótipo, que se abrem um a um ---------- */
  const tiles = $('#tiles'), four = RC.AREAS.slice(0, 4);
  tiles.innerHTML = four.map((a, i) => `<button type="button" class="tile" data-i="${i}" aria-pressed="false"><img src="img/${a.img}.webp" alt="">${RC.sinal(a.id)}<span class="tl">${a.nome}</span></button>`).join('');
  const tl = $$('.tile', tiles); let ti = -1, tt = 0;
  const pick = i => { ti = i; document.dispatchEvent(new CustomEvent('rc:quadro', { detail: i })); tl.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
  const auto = () => { clearInterval(tt); if (!reduced) tt = setInterval(() => { if (!document.hidden && !root.classList.contains('intro-on')) pick((ti + 1) % 4); }, 4200); };
  tl.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearInterval(tt); pick(i); } });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { clearInterval(tt); pick(i); } });
    b.addEventListener('click', () => { clearInterval(tt); if (ti === i) { openArea(i); $('#areas').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); } else pick(i); });
  });
  tiles.addEventListener('pointerleave', auto);
  document.addEventListener('rc:pronto', () => { pick(-1); clearInterval(tt); setTimeout(() => { if (ti < 0) pick(0); auto(); }, 650); });

  /* ---------- passos ---------- */
  $('.ps-t').innerHTML = RC.PASSOS.map(([v, x]) => `<li><h3>${v}</h3><p>${x}</p></li>`).join('');
  $('.ps-m').innerHTML = four.map(a => `<i>${RC.sinal(a.id)}</i>`).join('');

  /* ---------- áreas: seis quadros, um painel ---------- */
  const at = $('#ar-t'), ap = $('#ar-p');
  at.innerHTML = RC.AREAS.map((a, i) => `<button type="button" role="tab" id="t${i}" aria-controls="ar-p" data-i="${i}">${RC.sinal(a.id)}<span>${a.nome}</span></button>`).join('');
  const ab = $$('button', at); let ai = -1;
  function openArea(i, foco) {
    if (i === ai) return; const old = $('.ap', ap), dir = i > ai ? 1 : -1; ai = i; const a = RC.AREAS[i];
    ab.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; }); if (foco) ab[i].focus();
    ap.setAttribute('aria-labelledby', 't' + i);
    const n = document.createElement('div'); n.className = 'ap';
    n.innerHTML = `<div class="ap-f"><img src="img/${a.img}.webp" alt="">${RC.sinal(a.id)}</div><div class="ap-t"><h3>${a.nome}</h3><p>${a.txt}</p><ul>${a.lista.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
    ap.append(n); if (old) old.remove();
    if (!old || reduced) return;
    $('.ap-f', n).animate({ clipPath: ['polygon(50% 50%,50% 50%,50% 50%,50% 50%)', 'polygon(50% -60%,160% 50%,50% 160%,-60% 50%)'] }, { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)' });
    $$('.ap-t > h3, .ap-t > p, .ap-t li', n).forEach((e, k) => e.animate({ opacity: [0, 1], transform: [`translateX(${dir * 26}px)`, 'none'] }, { duration: 480, delay: 60 + k * 28, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'backwards' }));
  }
  ab.forEach((b, i) => { b.addEventListener('click', () => openArea(i)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); openArea((i + d + 6) % 6, true); } }); });
  openArea(0);

  /* ---------- obras ---------- */
  const og = $('#ob-g'), fil = $('#fil'), nomeCat = Object.fromEntries(RC.AREAS.map(a => [a.id, a.nome]));
  fil.innerHTML = RC.CATS.map(([k, n], i) => `<button type="button" data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('');
  og.innerHTML = RC.OBRAS.map((o, i) => `<button type="button" class="ob" data-i="${i}" data-c="${o.cat}" style="--r2:${o.r};view-transition-name:ob${i}">
    <img src="img/${o.img}.webp" alt="" loading="lazy"><span class="ob-t">${o.kw ? `<em>${o.kw}</em>` : ''}<b>${o.nome}</b><i>${nomeCat[o.cat]}</i></span></button>`).join('');
  fil.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    vt(() => {
      $$('button', fil).forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('.ob', og).forEach(x => { x.hidden = !!b.dataset.k && x.dataset.c !== b.dataset.k; });
    });
  });
  const dl = $('#obra');
  og.addEventListener('click', e => {
    const b = e.target.closest('.ob'); if (!b) return;
    const o = RC.OBRAS[b.dataset.i];
    dl.innerHTML = `<button type="button" class="x" aria-label="Fechar">${RC.sinal('equipamento')}</button><img src="img/${o.img}.webp" alt="${o.nome}">
      <div class="d-t">${RC.sinal(o.cat)}<div><h3 id="obra-t">${o.nome}</h3>${o.kw ? `<p class="kw">${o.kw}</p>` : ''}<p>${o.txt}</p>
      <div class="cta">${o.yt ? `<a class="btn" href="https://www.youtube.com/watch?v=${o.yt}" target="_blank" rel="noopener">Ver o vídeo</a>` : ''}<a class="btn alt" href="#contacto" data-fechar>Pedir algo parecido</a></div></div></div>`;
    dl.showModal();
  });
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x,[data-fechar]')) d.close(); }));

  /* ---------- história ---------- */
  const O = RC_LOGO.old;
  const antigo = `<svg viewBox="20 0 1940 530" role="img" aria-label="Primeiro logótipo da RC Automação"><rect x="514" y="28" width="1420" height="279" fill="#fff"/><g fill="#fff">${O.letters.slice(0, 2).map(d => `<path d="${d}"/>`).join('')}</g><g fill="#00A4E0">${O.letters.slice(2).map(d => `<path d="${d}"/>`).join('')}</g><g fill="none" stroke="#fff" stroke-width="7">${O.wires.map(w => `<path d="M${w[0]} 28V${w[1]}"/>`).join('')}<path d="M1453 498H1533M1573 420L1655 459 1573 497M1770 420L1813 463 1770 506 1727 463ZM1852 500L1890 422 1928 500"/></g></svg>`;
  const solar = `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="260" fill="#00A4E0"/><circle cx="300" cy="74" r="38" fill="#fff"/><path d="M0 176H400V260H0Z" fill="#19255B"/>${[0, 1, 2].map(k => `<g transform="translate(${28 + k * 122} 120)"><path d="M26 0H118L92 92H0Z" fill="#0B1131" stroke="#fff" stroke-width="3"/><path d="M57 0L31 92M87 0L61 92M17 31H109M9 61H101" stroke="#fff" stroke-width="1.6"/></g>`).join('')}</svg>`;
  $('#hs').innerHTML = RC.HISTORIA.map((h, i) => `<li><div class="hs-v ${h.logo || ''}">${h.logo === 'antigo' ? antigo : h.logo === 'novo' ? '<div class="nv"></div>' : h.ano === '2026' ? solar : `<img src="img/ecm.webp" alt="Painéis solares na cobertura da Empresa de Cervejas da Madeira" loading="lazy">`}</div><div class="hs-a">${RC.sinal(h.s)}<b>${h.ano}</b></div><p>${h.t}${h.url ? ` <a href="${h.url}" target="_blank" rel="noopener">${h.lig}</a>` : ''}</p></li>`).join('');
  const nv = RC.logo($('.nv')); seen($('.nv'), () => nv.play(), .6);
  const lis = $$('#hs li'), hio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); hio.unobserve(e.target); } }), { threshold: .35 });
  lis.forEach(l => hio.observe(l));
  $('#rever').addEventListener('click', () => { RC.intro.som(true); RC.intro.start('full'); });
  const sb = $('#som');
  sb.addEventListener('click', () => RC.intro.som(!RC.som));
  document.addEventListener('rc:som', () => { sb.dataset.on = !!RC.som; sb.setAttribute('aria-label', RC.som ? 'Desligar o som' : 'Ligar o som'); });

  /* ---------- marcas ---------- */
  $('#mq').innerHTML = RC.MARCAS.map((l, i) => { const u = h => `<ul ${h ? 'aria-hidden="true"' : ''}>${l.map(m => `<li>${m}</li>`).join('')}</ul>`; return `<div class="mq-r" data-r="${i}">${u()}${u(1)}</div>`; }).join('');

  /* ---------- contacto ---------- */
  const f = $('#form'), out = $('#f-out'), sub = $('button[type=submit]', f);
  $('#f-ass').innerHTML = [...RC.AREAS.map(a => a.nome), 'Tesla Powerwall', 'Outro assunto'].map(x => `<option>${x}</option>`).join('');
  const online = RC.CONFIG.formulario && /(^|\.)rcautomacao\.pt$/.test(location.hostname);
  sub.textContent = online ? 'Enviar mensagem' : 'Preparar e-mail';
  const say = (t, k) => { out.textContent = t; out.dataset.k = k || ''; };
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = $$('[required]', f).find(x => !x.checkValidity());
    $$('[required]', f).forEach(x => x.setAttribute('aria-invalid', !x.checkValidity()));
    if (bad) { bad.focus(); return say(bad.type === 'checkbox' ? 'Falta autorizar o uso dos dados para podermos responder.' : bad.type === 'email' ? 'Confirme o e-mail. Precisa de ter este formato: nome@exemplo.pt' : 'Falta preencher: ' + bad.closest('label').firstChild.textContent.trim().toLowerCase() + '.', 'erro'); }
    const d = Object.fromEntries(new FormData(f));
    if (online) {
      sub.disabled = true; say('A enviar…');
      try {
        const r = await fetch(RC.CONFIG.formulario, { method: 'POST', body: new FormData(f) });
        if (!r.ok) throw 0;
        f.reset(); sub.disabled = false; return say('Mensagem enviada. Respondemos por e-mail ou telefone.', 'ok');
      } catch (x) { sub.disabled = false; }
    }
    const corpo = `${d.mensagem}\n\n${d.nome}\n${d.telefone || ''}\n${d.email}`;
    out.dataset.k = 'ok'; out.innerHTML = '<p>A mensagem está pronta no seu programa de e-mail. Falta carregar em enviar. Se não abriu, copie-a e envie para geral@rcautomacao.pt.</p><button type="button" class="btn alt">Copiar mensagem</button>';
    $('button', out).onclick = ev => navigator.clipboard.writeText(`${d.assunto}\n\n${corpo}`).then(() => { ev.target.textContent = 'Copiada'; }, () => { ev.target.textContent = 'Não foi possível copiar'; });
    const a = document.createElement('a'); a.href = `mailto:geral@rcautomacao.pt?subject=${encodeURIComponent(d.assunto)}&body=${encodeURIComponent(corpo)}`; a.click();
  });
  $('#ano').textContent = new Date().getFullYear();

  /* ---------- barra da app (telemóvel) ---------- */
  const I = { inicio: 'M4 11.5 12 4l8 7.5V20h-5.5v-5h-5v5H4Z', areas: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z', casa: 'M12 3v8M7.5 5.6a8 8 0 1 0 9 0', obras: 'M3.5 19.5h17M6 19.5 9 8h6l3 11.5M9.8 5h4.4M8 13.5h8', contacto: 'M4 5h16v11H11l-4.5 4v-4H4Z' };
  const T = [['inicio', 'Início'], ['areas', 'Áreas'], ['casa', 'Casa'], ['obras', 'Obras'], ['contacto', 'Contacto']];
  $('#tab').innerHTML = T.map(([k, n]) => `<a href="#${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>${n}</a>`).join('');
  const secs = $$('main > section');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const id = e.target.id, k = { historia: 'obras', marcas: 'contacto' }[id] || id;
    $$('.nav a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + id));
    $$('#tab a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + k));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => spy.observe(s));

  /* ---------- instalar como app ---------- */
  const inst = $('#instalar'), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const app = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone;
  let ask = null; const framed = (() => { try { return self !== top; } catch (e) { return true; } })();
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; inst.hidden = false; });
  addEventListener('appinstalled', () => { inst.hidden = true; });
  if (ios && !app && !framed) inst.hidden = false;
  inst.addEventListener('click', async () => {
    if (ask) { ask.prompt(); await ask.userChoice; ask = null; inst.hidden = true; return; }
    const d = $('#ios');
    d.innerHTML = `<button type="button" class="x" aria-label="Fechar">${RC.sinal('equipamento')}</button><h3 id="ios-t">Instalar no iPhone ou iPad</h3>
      <ol><li>Toque em Partilhar <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg></li><li>Escolha “Adicionar ao ecrã principal”</li><li>Toque em Adicionar</li></ol>`;
    d.showModal();
  });
  if ('serviceWorker' in navigator && !framed && (location.protocol === 'https:' || location.hostname === '127.0.0.1')) navigator.serviceWorker.register('sw.js').catch(() => { });

})();
