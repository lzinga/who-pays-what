'use strict';
/* ---------- build: wealth gap per household (three pages, zooming out) ---------- */
const UNIT = WG[3].wl / WG[3].hh;
const GAPN = WG.map(w => Math.round(w.wl / w.hh / UNIT));
const gapZoom = $('#gapZoom'), gapFrame = $('#gapFrame');
const gapBlocks = [3, 2, 1, 0].map((wi, order) => {
  const w = WG[wi], n = GAPN[wi];
  const b = el('div', 'gb'); b.dataset.w = wi; b.dataset.o = order;
  const coins = Array.from({ length: n }, (_, k) => `<i style="--d:${Math.min(k * (n > 200 ? 1.6 : 14), 1300)}ms"></i>`).join('');
  b.innerHTML = `<div class="gb-l"><b>${w.n}</b><span>${n === 1 ? '1 coin' : 'about ' + (n > 500 ? Math.round(n / 50) * 50 : n) + ' coins'}</span></div><div class="gb-c">${coins}</div>`;
  gapZoom.appendChild(b); return b;
});
function gapText(i) {
  const w = WG[i], n = GAPN[i];
  return `<b>${w.n} by wealth</b> (${w.r}): ${pct(w.hh, 0)} of households, ${pct(w.wl)} of the wealth. The average household holds ${n === 1 ? 'the baseline: 1 coin' : 'about ' + n + ' times the average bottom-half household'}.`;
}
function setGap(z) {
  state.gapZ = z;
  gapBlocks.forEach((b, o) => b.classList.toggle('in', o <= z + 1));
  requestAnimationFrame(() => {
    const H = gapFrame.clientHeight, W = gapFrame.clientWidth, last = gapBlocks[z + 1];
    const need = last.offsetTop + last.offsetHeight + 8;
    const row1 = $('.gb-c', gapBlocks[1]), fitW = W / Math.max(1, row1.offsetWidth * (GAPN[2] > 0 ? 16 / 30 : 1) + 20);
    const wide = Math.max(...gapBlocks.slice(0, z + 2).map(b => $('.gb-c', b).offsetWidth)) + 4;
    const s = Math.min(z === 0 ? Math.min(1.9, fitW) : Math.max(1, Math.min(1.6, W / wide)), H / need);
    const dy = z === 0 ? 0 : Math.max(0, (H - need * s) / 2);
    gapZoom.style.transform = `translateY(${dy.toFixed(1)}px) scale(${s.toFixed(3)})`;
  });
}
function zeroGap() { gapBlocks.forEach(b => b.classList.remove('in')); gapZoom.style.transform = 'scale(1.9)'; }
addEventListener('resize', () => { if (STEPS[state.step].v === 'vGap') setGap(state.gapZ); });
