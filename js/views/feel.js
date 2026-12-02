'use strict';
/* ---------- build: who feels each tax more (step 10) ---------- */
const rowsF = $('#rowsF'), feelCtl = $('#feelCtl');
const FEEL = [
  { k:'State & local', col:'--sl', ax:16, itep:'sl', lo:'lowest fifth', hi:'top 1%', down:true,
    sub:'State and local taxes as a share of income.',
    src:'State and local taxes as a share of family income. ITEP, 2024 projection. Tap a row.',
    facts:'Sales and property taxes take more of a smaller income. ITEP finds 41 states tax the top 1% at a lower rate than every other income group. The gap varies a lot from state to state.' },
  { k:'Sales', col:'--sl', ax:8, lo:'lowest fifth', hi:'top 1%', down:true,
    rows:[['Top 1%', 'income over $737,400', 1.0], ['Middle 20%', '$45,900 to $80,400', 4.8], ['Lowest 20%', 'under $23,500', 7.0]],
    sub:'Sales and excise taxes alone, as a share of income.',
    src:'Sales and excise taxes as a share of income, non-elderly taxpayers, 2024 law. ITEP, Who Pays? 7th edition.',
    facts:'These taxes are charged when you spend, so they take more where more of the income gets spent. The top 1% pays about 1 cent per dollar of income; the lowest fifth about 7 cents.' },
  { k:'Payroll', col:'--tax', ax:7, lo:'bottom fifth', hi:'top 1%', down:true,
    rows:[['Top 1%', '', 2.1], ['Top 20%', '', 5.7], ['Bottom 20%', '', 6.1]],
    sub:'Payroll tax, employee and employer halves, as a share of income.',
    src:'Payroll tax as a share of income, 2021, both halves. Tax Policy Center estimates as reported by CBPP.',
    facts:'Payroll tax starts on the first dollar, with no standard deduction, and Social Security stops at $184,500. About two thirds of taxpayers pay more payroll tax than income tax counting both halves; counting only the employee’s half it is under half.' },
  { k:'Federal', col:'--tax', ax:30, itep:'fed', lo:'lowest fifth', hi:'top 1%', down:false,
    sub:'Every federal tax (income, payroll, corporate, excise), as a share of income.',
    src:'All federal taxes as a share of family income. ITEP, 2024 projection. Tap a row.',
    facts:'Add up every federal tax, payroll included, and the pattern reverses: the rate rises with income. This is where most of the progressivity comes from.' },
  { k:'All taxes', col:'--tax', ax:40, itep:'tot', lo:'lowest fifth', hi:'top 1%', down:false,
    sub:'Federal, state and local taxes together, as a share of income.',
    src:'All federal, state and local taxes as a share of family income. ITEP, 2024 projection. Tap a row.',
    facts:'With state and local taxes added, the rate still rises with income. The unevenness is in particular taxes, not the total. Benefits are not netted out; means-tested ones such as SNAP and Medicaid are concentrated at lower incomes (CBO).' }
];
FEEL.forEach(L => {
  L.data = L.rows || ITEP.map(g => [g.n, g.s, g[L.itep], g]);
  L.hiV = L.data[0][2]; L.loV = L.data[L.data.length - 1][2];
});
FEEL.forEach((L, i) => {
  const b = el('button', '', L.k); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
  b.addEventListener('click', () => { setFeel(i); });
  feelCtl.appendChild(b);
});
function setFeel(i) {
  state.feel = i; const L = FEEL[i];
  $$('button', feelCtl).forEach((b, k) => b.setAttribute('aria-checked', String(k === i)));
  const ab = $$('button', feelCtl)[i]; if (ab && feelCtl.scrollWidth > feelCtl.clientWidth) feelCtl.scrollTo({ left: Math.max(0, ab.offsetLeft - 24), behavior: reduce ? 'auto' : 'smooth' });
  const pair = $('#feelPair');
  pair.innerHTML = `<div><b data-n="lo">0%</b><small>${L.lo}</small></div><i>vs</i><div><b data-n="hi">0%</b><small>${L.hi}</small></div>`;
  setNum($('[data-n="lo"]', pair), L.loV, v => pct(v)); setNum($('[data-n="hi"]', pair), L.hiV, v => pct(v));
  const vd = $('#feelVerdict');
  vd.textContent = L.down ? 'Lower incomes pay a bigger share' : 'Higher incomes pay a bigger share';
  vd.dataset.dir = L.down ? 'down' : 'up';
  $('#feelSub').textContent = L.sub;
  $('#feelFacts').textContent = L.facts;
  rowsF.style.setProperty('--n', L.data.length);
  rowsF.classList.toggle('few', L.data.length < 5);
  rowsF.innerHTML = '';
  L.data.forEach(([n, sm, v, g], k) => {
    const r = el('div', 'row');
    if (g) { r.dataset.ig = ITEP.indexOf(g); r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false'); if (state.you && state.you.itep === r.dataset.ig * 1) r.classList.add('is-you'); }
    else r.style.cursor = 'default';
    r.innerHTML = `<div class="lab"><b>${n}<i class="you">You</i></b><small>${sm}</small></div>
      <div class="track"><div class="seg fb" style="width:0;background:var(${L.col})"></div></div><div class="end">${pct(v)}</div>`;
    rowsF.appendChild(r);
  });
  void rowsF.offsetWidth;
  $$('.row', rowsF).forEach((r, k) => {
    const sg = $('.seg.fb', r);
    sg.style.transitionDelay = (reduce ? 0 : k * 55) + 'ms';
    sg.style.width = (L.data[k][2] / L.ax * 100) + '%';
  });
  if (STEPS[state.step].v === 'vFeel') { refreshReadout(); applyHl(); }
}
function zeroFeel() { rowsF.innerHTML = ''; }
