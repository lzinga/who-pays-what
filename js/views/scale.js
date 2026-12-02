'use strict';
/* ---------- build: scale view (steps 4-5, driven by scroll) ---------- */
const rowsS = $('#rowsS'), scaleHead = $('#scaleHead'), scaleLbl = $('#scaleLbl'), vScale = $('#vScale');
bands.forEach(b => {
  const r = el('div', 'row');
  r.dataset.g = b.i; r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false');
  r.innerHTML = `<div class="lab"><b>${b.name}<i class="you">You</i></b><small>avg ${money(b.avgInc)}</small></div>
    <div class="track clip"><div class="seg keep" style="width:0"></div><div class="seg taxs" style="width:0"></div></div>
    <div class="end">${pct(b.rate, 0)}<small>${approx(b.avgTax)}</small></div>`;
  rowsS.appendChild(r);
});
const scaleTicks = Array.from({ length: 6 }, () => { const s = el('span', 'tk'); scaleHead.appendChild(s); return s; });
const SC_LO = 30000, SC_HI = 2200000;
const smooth = p => { const x = clamp((p - .1) / .8, 0, 1); return x * x * (3 - 2 * x); };
const scaleAt = p => Math.exp(Math.log(SC_LO) + (Math.log(SC_HI) - Math.log(SC_LO)) * smooth(p));
function applyScale(max) {
  state.axis = max;
  $$('.row', rowsS).forEach((r, i) => {
    const b = bands[i];
    const keepW = (b.avgInc - b.avgTax) / max * 100, taxW = b.avgTax / max * 100;
    const keep = $('.seg.keep', r), tx = $('.seg.taxs', r);
    keep.style.width = Math.max(keepW, 0) + '%';
    tx.style.left = keepW + '%'; tx.style.width = taxW + '%';
    r.classList.toggle('clipped', b.avgInc > max);
  });
  scaleLbl.textContent = 'Axis to ' + money(max);
  const raw = max / 3, mag = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / mag;
  const step = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * mag;
  const vals = []; for (let v = step; v / max < .88 && vals.length < 6; v += step) vals.push(v);
  scaleTicks.forEach((e, i) => {
    const v = vals[i];
    if (v == null) { e.style.opacity = 0; return; }
    e.style.opacity = 1; e.style.left = (v / max * 100) + '%'; e.textContent = money(v);
  });
}
function zeroScale() { $$('.seg', rowsS).forEach(s => { s.style.width = '0%'; s.style.left = '0%'; }); }
let enterTimer = null;
function enterScale() {
  vScale.classList.add('enter');
  applyScale(scaleAt(state.scaleP));
  clearTimeout(enterTimer);
  enterTimer = setTimeout(() => vScale.classList.remove('enter'), 1000);
}
