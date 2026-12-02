'use strict';
/* ---------- income input, slider and the "have they entered it?" tracking ---------- */
const incInput = $('#inc'), incBox = $('#incomeBox'), incClr = $('#incClr'), trySlider = $('#trySlider');
const S_MIN = 10000, S_MAX = 2000000, S_N = 1000;
const sToInc = v => S_MIN * Math.pow(S_MAX / S_MIN, v / S_N);
const incToS = n => clamp(Math.log(n / S_MIN) / Math.log(S_MAX / S_MIN), 0, 1) * S_N;
const niceInc = n => n < 100000 ? Math.round(n / 500) * 500 : n < 500000 ? Math.round(n / 1000) * 1000 : Math.round(n / 5000) * 5000;
incInput.addEventListener('input', () => {
  const raw = incInput.value, caret = incInput.selectionStart || 0;
  const before = raw.slice(0, caret).replace(/\D/g, '').length;
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  const n = digits ? parseInt(digits, 10) : 0;
  const f = n ? n.toLocaleString('en-US') : '';
  incInput.value = f;
  let pos = 0, seen = 0;
  while (pos < f.length && seen < before) { if (/\d/.test(f[pos])) seen++; pos++; }
  try { incInput.setSelectionRange(pos, pos); } catch (e) {}
  setIncome(n > 0 ? n : null, 'type');
});
incClr.addEventListener('click', () => { incInput.value = ''; setIncome(null, 'clear'); incInput.focus(); });
trySlider.addEventListener('input', () => {
  const n = niceInc(sToInc(+trySlider.value));
  incInput.value = fmtInt(n); setIncome(n, 'slider');
});
$('#heroP').addEventListener('click', e => { if (e.target.closest('#heroEdit')) { incInput.focus(); incInput.select(); } });

function nudge() {
  if (state.income || state.hasEntered || state.cleared || state.nudges[state.step]) return;
  state.nudges[state.step] = 1;
  incBox.classList.remove('attn'); void incBox.offsetWidth; incBox.classList.add('attn');
}
const HERO_DEFAULT = $('#heroP').innerHTML;
function renderHero() {
  const n = state.income;
  $('#heroP').innerHTML = n
    ? `You may have heard that the top 1% paid 38.4% of federal income tax in 2023. That is accurate, and it is one of several true ways to describe the same data. You entered <b>${full(n)}</b>: you're marked on the charts as you scroll, and the later steps use your number. <button type="button" class="linkish" id="heroEdit">Change it</button>`
    : HERO_DEFAULT;
}
function renderPL() {
  const inc = eff(), f = state.filing;
  const lead = state.income ? `At your ${full(inc)}` : `Example, ${full(inc)}`;
  const ask = state.income ? '' : ' Type yours above or drag the slider.';
  const std = STD[f], taxable = Math.max(0, inc - std), bf = bracketFill(taxable, f);
  const tax = bf.reduce((s, x) => s + x.tax, 0), reached = bf.filter(x => x.amt > 0), top = reached[reached.length - 1];
  const p = payroll(inc), w = ordTax(taxable, f), g = gainTax(inc, f);
  const fg = ITEP[locateItep(inc)];
  const grp = `<b>${lead}</b>: ITEP's "${fg.n}" group (${fg.r})`;
  const pl = {
    f_sl: `${grp} pays about ${pct(fg.sl)} of income in state and local taxes.${ask}`,
    f_fed: `${grp} pays about ${pct(fg.fed)} of income in federal taxes.${ask}`,
    f_all: `${grp} pays about ${pct(fg.fed)} in federal taxes and ${pct(fg.sl)} in state and local taxes, ${pct(fg.tot)} in all.${ask}`,
    brk: top ? `<b>${lead}</b> (${FILING[f]}): your top bracket is ${pct(top.rate * 100, 0)}, but the tax is about ${approx(tax)}, or ${pct(tax / inc * 100)} of income.${ask}`
           : `<b>${lead}</b> is under the standard deduction, so there is no federal income tax.${ask}`,
    pay: `<b>${lead}</b>: payroll tax is about ${approx(p.total)} (${pct(p.total / inc * 100)} of pay). ${inc > SS_CAP ? `Social Security stops around ${capDate(inc)}.` : 'It comes out of every paycheck all year.'}${ask}`,
    y_all: `<b>${lead}</b>: about ${approx(inc * fg.tot / 100)} a year in federal, state and local taxes together (${pct(fg.tot)}), leaving about ${approx(inc - inc * fg.tot / 100)}.${ask}`,
    y_bill: top ? `<b>${lead}</b> (${FILING[f]}): about ${approx(tax)} in federal income tax and ${approx(p.total)} in payroll tax, before credits and state tax.${ask}` : `<b>${lead}</b> is under the standard deduction: no federal income tax, and about ${approx(p.total)} in payroll tax.${ask}`,
    gain: `<b>${lead}</b> as a paycheck: about ${approx(w)} in income tax. As a gain you sold after a year: about ${approx(g)}. As a gain you haven't sold: $0 until you sell.${ask}`
  };
  $$('.pl').forEach(e => { e.innerHTML = pl[e.dataset.pl] || ''; });
  $('#finH').textContent = state.income ? 'Here is where you land' : 'Where do you land?';
  $('#finP').innerHTML = state.income
    ? `You entered ${full(state.income)}. Your group is marked on every chart. Change it any time in the box up top.`
    : 'Type your yearly pre-tax income above (your household\'s, if you file jointly) or tap an example. Your group is marked on every chart.';
}
function syncTry() {
  $('#tryLbl').textContent = state.income ? 'Your income' : 'Example income';
  $('#tryVal').textContent = full(eff());
  if (document.activeElement !== trySlider) trySlider.value = incToS(eff());
}
function syncPersonal() { updBrk(); updPay(); updGain(); renderPL(); renderYou(); renderStates(); if (STEPS[state.step].v === 'vHalf') setHalf(STEPS[state.step].mode); syncTry(); }
function setIncome(n, src) {
  state.income = n;
  if (n) { state.hasEntered = true; const y = locate(n); y.itep = locateItep(n); state.you = y; }
  else { state.you = null; if (src === 'clear') state.cleared = true; }
  incBox.classList.remove('attn'); incBox.classList.toggle('set', !!n); incClr.hidden = !n;
  $$('.row[data-g]').forEach(r => r.classList.toggle('is-you', !!state.you && +r.dataset.g === state.you.i));
  $$('.row[data-ig]').forEach(r => r.classList.toggle('is-you', !!state.you && +r.dataset.ig === state.you.itep));
  const idx = state.you ? state.you.idx : -1;
  dots.forEach((d, k) => {
    const me = k === idx; d.classList.toggle('me', me);
    if (me && idx !== state.lastIdx) { d.classList.remove('ping'); void d.offsetWidth; d.classList.add('ping'); } else if (!me) d.classList.remove('ping');
  });
  state.lastIdx = idx;
  syncPersonal(); refreshReadout(); renderHero();
}
