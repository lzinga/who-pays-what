'use strict';
/* ---------- build: bars view (steps 0-2) ---------- */
const AXB = 44, AXR = 2.4, P1 = 100 / AXR;
const rowsB = $('#rowsB');
bands.forEach(b => {
  const r = el('div', 'row');
  r.dataset.g = b.i; r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false');
  r.innerHTML = `<div class="lab"><b>${b.name}<i class="you">You</i></b><small>${b.short}</small></div>
    <div class="track"><span class="ref"></span>
      <div class="bar inc" style="width:0"><span class="val">${pct(b.inc)}</span></div>
      <div class="bar tax" style="width:0"><span class="val">${pct(b.tx)}</span></div>
      <div class="rbar" style="left:${P1}%;width:0"></div></div>
    <div class="end"></div>`;
  rowsB.appendChild(r);
});
const barsHead = $('#barsHead'), barsEnd = $('#barsEnd'), vBars = $('#vBars');
function setBarsMode(m) {
  vBars.classList.remove('mode-tax', 'mode-both', 'mode-ratio');
  vBars.classList.add('mode-' + m);
  $$('.row', rowsB).forEach((r, i) => {
    const b = bands[i];
    const inc = $('.bar.inc', r), tax = $('.bar.tax', r), rb = $('.rbar', r), end = $('.end', r);
    const d = reduce ? 0 : i * 70;
    [inc, tax, rb].forEach(x => x.style.transitionDelay = d + 'ms');
    inc.style.width = m === 'both' ? (b.inc / AXB * 100) + '%' : '0%';
    tax.style.width = m === 'ratio' ? '0%' : (b.tx / AXB * 100) + '%';
    if (m === 'ratio') {
      if (b.ratio >= 1) { rb.classList.remove('lt'); rb.style.left = P1 + '%'; rb.style.width = ((b.ratio - 1) / AXR * 100) + '%'; }
      else { rb.classList.add('lt'); rb.style.left = (b.ratio / AXR * 100) + '%'; rb.style.width = ((1 - b.ratio) / AXR * 100) + '%'; }
      setNum(end, b.ratio, v => v.toFixed(1) + '×', 800);
    } else { rb.style.left = P1 + '%'; rb.style.width = '0%'; end.textContent = ''; end._cur = 1; }
  });
  if (m === 'tax') barsHead.innerHTML = '<span style="left:0">Share of all federal income tax paid</span>';
  else if (m === 'both') barsHead.innerHTML = '<span style="left:0">Share of all income, and of all income tax</span>';
  else barsHead.innerHTML = `<span style="right:${100 - P1}%;padding-right:8px">pays less</span><span style="left:${P1}%;padding-left:8px">pays more</span>`;
  barsEnd.textContent = m === 'ratio' ? '× its share' : '';
}
function zeroBars() {
  $$('.bar,.rbar', rowsB).forEach(x => { x.style.width = '0%'; x.style.transitionDelay = '0ms'; });
  $$('.rbar', rowsB).forEach(x => { x.style.left = P1 + '%'; });
}
