'use strict';
/* ---------- build: typical vs average (step 13) ---------- */
const AXN = 2600, nwMed = $('#nwMed'), nwMean = $('#nwMean'), ageChips = $('#ageChips');
AGE.forEach((a, i) => {
  const b = el('button', '', a.k); b.type = 'button'; b.setAttribute('aria-pressed', String(i === 0));
  b.addEventListener('click', () => { state.age = i; updNw(); });
  ageChips.appendChild(b);
});
function updNw() {
  const a = AGE[state.age];
  $$('button', ageChips).forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.age)));
  nwMed.style.width = (a.med / AXN * 100) + '%'; nwMean.style.width = (a.mean / AXN * 100) + '%';
  $('.val', nwMed).textContent = fmtK(a.med); $('.val', nwMean).textContent = fmtK(a.mean);
  setNum($('#nwMult'), a.mean / a.med, v => v.toFixed(1) + '×');
  $('#nwSub').textContent = `the mean divided by the median, for ${a.lbl}. Net worth in 2025 dollars.`;
}
function zeroNw() { nwMed.style.width = '0%'; nwMean.style.width = '0%'; $('#nwMult')._cur = 1; $('#nwMult').textContent = '1.0×'; }
