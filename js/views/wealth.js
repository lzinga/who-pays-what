'use strict';
/* ---------- build: wealth (two pages) ---------- */
const AXW = 56, rowsW = $('#rowsW'), vWealth = $('#vWealth'), wlHead = $('#wlHead');
WG.forEach((w, i) => {
  const r = el('div', 'row'); r.dataset.w = i; r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false');
  r.innerHTML = `<div class="lab"><b>${w.n}</b><small>${w.s}</small></div>
    <div class="track">
      <div class="bar hc" style="width:0"><span class="val">${pct(w.hh, 0)}</span></div>
      <div class="bar inc" style="width:0"><span class="val">${pct(w.inc)}</span></div>
      <div class="bar tax" style="width:0"><span class="val">${pct(w.tx)}</span></div>
      <div class="bar wl" style="width:0"><span class="val">${pct(w.wl)}</span></div></div>
    <div class="end"></div>`;
  rowsW.appendChild(r);
});
function setWealth(m) {
  vWealth.classList.remove('mode-who', 'mode-cmp'); vWealth.classList.add('mode-' + m);
  $$('.row', rowsW).forEach((r, i) => {
    const w = WG[i], d = reduce ? 0 : i * 80;
    const bars = { hc: $('.bar.hc', r), inc: $('.bar.inc', r), tax: $('.bar.tax', r), wl: $('.bar.wl', r) };
    Object.values(bars).forEach(x => { x.style.transitionDelay = d + 'ms'; });
    bars.hc.style.width = m === 'who' ? (w.hh / AXW * 100) + '%' : '0%';
    bars.inc.style.width = m === 'cmp' ? (w.inc / AXW * 100) + '%' : '0%';
    bars.tax.style.width = m === 'cmp' ? (w.tx / AXW * 100) + '%' : '0%';
    bars.wl.style.width = (w.wl / AXW * 100) + '%';
  });
  wlHead.innerHTML = m === 'who'
    ? '<span style="left:0">Households and wealth, by share</span>'
    : '<span style="left:0">Income, tax and wealth, by share</span>';
}
function zeroWealth() { $$('.bar', rowsW).forEach(x => { x.style.width = '0%'; x.style.transitionDelay = '0ms'; }); }
