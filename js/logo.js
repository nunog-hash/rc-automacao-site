/* Animação do logótipo actual da RC Automação.
   RC.logo(elemento)  -> cria o logótipo em SVG
   .play()            -> anima (2,4 s)      .render(t) -> desenha o instante t, em segundos */
window.RC = window.RC || {};
(function () {
  const D = RC_LOGO.new, NS = 'http://www.w3.org/2000/svg';
  const clamp = x => Math.min(1, Math.max(0, x));
  const M = RC.math = {
    clamp,
    seg: (t, a, b) => clamp((t - a) / (b - a)),
    lerp: (a, b, p) => a + (b - a) * p,
    out: x => 1 - Math.pow(1 - x, 3),
    inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    back: x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2)
  };
  const CX = [73.4, 93.43, 113.53, 133.64], CY = 9.385;
  let n = 0;
  RC.reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  RC.DUR = 2.5;

  RC.logo = function (host) {
    const id = 'rc-clip-' + (n++);
    host.innerHTML =
      `<svg class="rc-logo" viewBox="0 -1 208 50" role="img" aria-label="RC Automação" xmlns="${NS}">
        <defs><clipPath id="${id}"><rect x="0" y="26.4" width="208" height="18.6"/></clipPath></defs>
        ${D.tiles.map((d, i) => `<g data-tile><path class="rc-a" d="${d}"/><g data-glyph><path class="rc-g" d="${D.glyphs[i]}"/></g></g>`).join('')}
        <g clip-path="url(#${id})"><path data-rc class="rc-a" d="${D.R}"/><path data-rc class="rc-a" d="${D.C}"/>
        ${D.letters.map(d => `<path data-l class="rc-t" d="${d}"/>`).join('')}</g>
        <path data-til class="rc-a" d="${D.til}"/><path data-ced class="rc-a" d="${D.ced}"/></svg>`;
    const svg = host.firstElementChild, all = s => [...svg.querySelectorAll(s)];
    const tiles = all('[data-tile]'), glyphs = all('[data-glyph]'), rc = all('[data-rc]'), ls = all('[data-l]');
    const til = svg.querySelector('[data-til]'), ced = svg.querySelector('[data-ced]');
    const set = (e, tr, o) => { e.setAttribute('transform', tr); e.setAttribute('opacity', o == null ? 1 : o); };
    const about = (x, y, inner) => `translate(${x} ${y}) ${inner} translate(${-x} ${-y})`;

    function render(t) {
      tiles.forEach((e, i) => {
        const d = i * .12, p = M.back(M.seg(t, .05 + d, .5 + d));
        const pulse = Math.sin(Math.PI * M.seg(t, 1.75 + i * .12, 2.1 + i * .12)) * .1;
        set(e, about(CX[i], CY, `scale(${Math.max(.0001, p + pulse)})`));
        const q = M.out(M.seg(t, .4 + d, .95 + d)), g = glyphs[i];
        if (i === 0) set(g, about(CX[0], CY, `scale(1 ${Math.max(.0001, q)})`));
        if (i === 1) set(g, `translate(${(1 - q) * -7} 0)`, q);
        if (i === 2) set(g, about(CX[2], CY, `rotate(${(1 - q) * 180}) scale(${Math.max(.0001, q)})`));
        if (i === 3) set(g, `translate(0 ${(1 - q) * 6})`, q);
      });
      rc.forEach((e, i) => set(e, `translate(0 ${(1 - M.out(M.seg(t, .55 + i * .07, 1.05 + i * .07))) * 20})`));
      ls.forEach((e, i) => set(e, `translate(0 ${(1 - M.out(M.seg(t, .7 + i * .055, 1.25 + i * .055))) * 20})`));
      const a = M.out(M.seg(t, 1.4, 1.85));
      set(til, `translate(${(1 - a) * 26} 0)`, a);
      set(ced, `translate(${(1 - a) * -26} 0)`, a);
    }
    let raf = 0;
    function play(done) {
      cancelAnimationFrame(raf);
      if (RC.reduced()) { render(RC.DUR); done && done(); return; }
      const t0 = performance.now();
      (function f(now) {
        const t = Math.max(0, (now - t0) / 1000);
        render(Math.min(t, RC.DUR));
        if (t < RC.DUR) raf = requestAnimationFrame(f); else done && done();
      })(t0);
    }
    render(RC.DUR);
    return { svg, render, play };
  };
})();
