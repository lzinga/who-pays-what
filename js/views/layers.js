'use strict';
/* ---------- build: layers view (step 6) ---------- */
const rowsL = $('#rowsL'), AXL = 40;
ITEP.forEach((g, i) => {
  const r = el('div', 'row');
  r.dataset.ig = i; r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false');
  r.innerHTML = `<div class="lab"><b>${g.n}<i class="you">You</i></b><small>${g.s}</small></div>
    <div class="track"><div class="seg fed" style="width:0"></div><div class="seg sl" style="width:0"></div><span class="tot" style="left:0"></span></div><div class="end"></div>`;
  rowsL.appendChild(r);
});
function setLayers(m) {
  state.layers = m;
  $$('.ctl button[data-m]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.m === m)));
  $$('.row', rowsL).forEach((r, i) => {
    const g = ITEP[i];
    const fw = g.fed / AXL * 100, sw = m === 'all' ? g.sl / AXL * 100 : 0;
    const f = $('.seg.fed', r), s = $('.seg.sl', r), t = $('.tot', r);
    const d = reduce ? 0 : i * 50;
    [f, s].forEach(x => x.style.transitionDelay = d + 'ms');
    f.style.width = fw + '%';
    s.style.left = `calc(${fw}% + 2px)`; s.style.width = sw + '%';
    t.style.left = (fw + sw) + '%';
    t.textContent = pct(m === 'all' ? g.tot : g.fed);
  });
}
function zeroLayers() { $$('.seg', rowsL).forEach(s => { s.style.width = '0%'; }); $$('.tot', rowsL).forEach(t => { t.style.left = '0%'; }); }
