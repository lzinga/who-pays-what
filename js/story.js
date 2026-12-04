'use strict';
/* ---------- highlight + readout ---------- */
const readout = $('#readout');
function setReadout(html) { readout.innerHTML = html; }
function irsText(b) {
  return `<b>${b.name}</b> · ${b.range} · ${b.pop}% of returns (${mil(b.ret)}) · earns ${pct(b.inc)} of income, pays ${pct(b.tx)} of income tax, average rate ${pct(b.rate)}`;
}
function scaleText(b) {
  return `<b>${b.name}</b>: the average return reports ${full(b.avgInc)} and pays ${full(b.avgTax)} (${pct(b.rate)}), keeping ${full(b.avgInc - b.avgTax)}.`;
}
function itepText(g) {
  return `<b>${g.n}</b> · ${g.r} · federal ${pct(g.fed)} + state and local ${pct(g.sl)} = ${pct(g.tot)} of income. Groups are 20% (or less) of families each.`;
}
function wealthText(i, mode) {
  const w = WG[i], base = `<b>${w.n} by wealth</b> (net worth ${w.r}) are ${pct(w.hh, 0)} of households and hold ${pct(w.wl)} of household wealth.`;
  return mode === 'cmp' ? base + ` The matching slice of tax returns, ranked by income (not the same people), earns ${pct(w.inc)} and pays ${pct(w.tx)} of income tax.` : base;
}
const RO = {
  stat: 'Tap a row for details. Groups are ranked by adjusted gross income on tax returns.',
  add: 'Orange is the share of income, blue the share of tax. Tap a row for details.',
  ratio: 'Above the line: pays more than its share of income. Below: less.',
  dots: 'Each dot is 1 in 100 tax returns. Tap a dot, a bar or a name below.',
  zoom: 'Scroll to zoom the scale. Tap a row for details.',
  layers: 'Federal taxes include income, payroll, corporate and excise. Groups are share of families.',
  brk: '2026 federal brackets and standard deduction (IRS Rev. Proc. 2025-32). Wages only: no credits, other deductions or state tax.',
  pay: 'Employee share of 2026 payroll tax on wages (SSA, IRS). Hover the chart to try other pay levels. Self-employed people pay both halves.',
  gain: '2026 long-term rates apply to taxable income. Compare the same dollars as pay, a sold gain and an unsold gain.',
  w_who: 'Households ranked by net worth. Hollow bar: share of households. Purple bar: share of the wealth. Federal Reserve, Q2 2026. Tap a group.',
  wealth: 'The top 1% by income and the top 1% by wealth overlap but are not the same people. Income: IRS, 2023. Wealth: Federal Reserve, Q2 2026. Tap a group.',
  gap: 'Derived from Federal Reserve shares, Q2 2026: share of wealth ÷ share of households. Tap a group.',
  topw: 'Area = coins. 1 coin = the average bottom-half household\'s wealth. Federal Reserve, Q2 2026.',
  topr: 'IRS Statistics of Income, Table 4.1, tax year 2023. Total income tax ÷ adjusted gross income, returns excluding dependents.',
  topc: 'Blue: IRS 2023 tax ÷ income. Purple: the same average tax per return ÷ average wealth per household (Fed, Q2 2026; SCF 2025 mean). Different households, so a rough comparison.',
  stmine: 'Total state and local taxes as a share of family income. ITEP, Who Pays? 7th edition (2024 law, 2023 incomes, seniors excluded).',
  strank: 'Each column is a state, lowest to highest, for your income group. ITEP, Who Pays? 7th edition. Tap a column.',
  stinc: 'Rough estimate: wages only, standard deduction and personal exemption, 2026 rules (Tax Foundation table). No credits or local income taxes. Tap a column.',
  half: 'Each bar is $1 of income; tick marks every 10¢. ITEP 2024, families. Tap a row.',
  yard1: 'Average federal income tax per return. IRS via Tax Foundation, 2023. Middle = 50th to 75th percentile. Log scale.',
  yard2: 'Every federal, state and local tax as a share of income. ITEP, 2024.',
  yard3: 'State and local taxes as a share of income. ITEP, Who Pays? 7th edition.',
  yard4: 'Cents of an extra $1 of pay lost to taxes and smaller benefits (effective marginal tax rate). Low-income: CBO 2016 average for low- and moderate-income workers; shaded range shows typical spread. Middle: $75,000 single, 22% + 7.65%. Top: 37% + 1.45% + 0.9% Medicare, 2026.',
  nw: 'Federal Reserve Survey of Consumer Finances, 2025, in 2025 dollars. Median = the middle family. Mean = total wealth ÷ families.',
  you: 'Your group is marked on the earlier charts, and your dot is ringed in the 100.'
};
// One entry per scroll page. The page cards in the HTML follow this order.
const FEELT = 'Share of income paid, by tax', LAYT = 'Share of income paid in taxes', DEFT = 'The top 1%, counted three ways', ZT = 'Average income per return';
const STEPS = [
  { k:'stat',  v:'vBars',   mode:'tax',   t:'Share of federal income tax paid', part:0, ro:RO.stat },
  { k:'add',   v:'vBars',   mode:'both',  t:'Income earned and income tax paid', part:0, ro:RO.add },
  { k:'ratio', v:'vBars',   mode:'ratio', t:'Tax share ÷ income share', part:0, ro:RO.ratio },
  { k:'dots',  v:'vDots',   t:'100 tax returns, 100% of the income', part:0, ro:RO.dots },
  { k:'zin',   v:'vScale',  t:ZT, part:0, ro:RO.zoom },
  { k:'zout',  v:'vScale',  t:ZT, part:0, ro:RO.zoom },
  { k:'fed',   v:'vLayers', layers:'fed', t:LAYT, part:1, ro:RO.layers },
  { k:'all',   v:'vLayers', layers:'all', t:LAYT, part:1, ro:RO.layers },
  { k:'def0',  v:'vDef',    def:0, t:DEFT, part:1, ro:DEF[0].src },
  { k:'def1',  v:'vDef',    def:1, t:DEFT, part:1, ro:DEF[1].src },
  { k:'def2',  v:'vDef',    def:2, t:DEFT, part:1, ro:DEF[2].src },
  { k:'brk',   v:'vBrk',    t:'Federal income tax, bracket by bracket', part:2, personal:1, nudge:1, ro:RO.brk },
  { k:'pay',   v:'vPay',    t:'Payroll tax as a share of pay, 2026', part:2, personal:1, nudge:1, ro:RO.pay },
  { k:'gain',  v:'vGain',   t:'The same dollars, taxed three ways', part:2, personal:1, nudge:1, ro:RO.gain },
  { k:'f_sl',  v:'vFeel',   lens:0, t:FEELT, part:3, personal:1, nudge:1 },
  { k:'f_sales', v:'vFeel', lens:1, t:FEELT, part:3 },
  { k:'f_pay', v:'vFeel',   lens:2, t:FEELT, part:3 },
  { k:'f_fed', v:'vFeel',   lens:3, t:FEELT, part:3, personal:1 },
  { k:'f_all', v:'vFeel',   lens:4, t:FEELT, part:3, personal:1 },
  { k:'h_sl', v:'vHalf', mode:'sl', t:'Out of every dollar earned', part:3, ro:RO.half },
  { k:'h_all', v:'vHalf', mode:'all', t:'Out of every dollar earned', part:3, ro:RO.half },
  { k:'y1', v:'vYard', yard:0, t:'Who feels it most?', part:3, ro:RO.yard1 },
  { k:'y2', v:'vYard', yard:1, t:'Who feels it most?', part:3, ro:RO.yard2 },
  { k:'y3', v:'vYard', yard:2, t:'Who feels it most?', part:3, ro:RO.yard3 },
  { k:'y4', v:'vYard', yard:3, t:'Who feels it most?', part:3, ro:RO.yard4 },
  { k:'w_who', v:'vWealth', mode:'who', t:'Share of households and share of wealth', part:4, ro:RO.w_who },
  { k:'w_cmp', v:'vWealth', mode:'cmp', t:'Income, income tax and wealth', part:4, ro:RO.wealth },
  { k:'gap1', v:'vGap', zoom:0, t:'Wealth per household, in coins', part:4, ro:RO.gap },
  { k:'gap2', v:'vGap', zoom:1, t:'Wealth per household, in coins', part:4, ro:RO.gap },
  { k:'gap3', v:'vGap', zoom:2, t:'Wealth per household, in coins', part:4, ro:RO.gap },
  { k:'top1', v:'vTopW', t:'Wealth per household at the very top', part:4, ro:RO.topw },
  { k:'top2', v:'vTopR', t:'Federal income tax at the very top, 2023', part:4, ro:RO.topr },
  { k:'top3', v:'vTopC', t:'The same tax, measured two ways', part:4, ro:RO.topc },
  { k:'nw',    v:'vNw',     t:'Median and mean family net worth', part:4, ro:RO.nw },
  { k:'you',   v:'vYou',    card:'irs',  t:'Where you land', part:5, nudge:1, ro:RO.you },
  { k:'you_all', v:'vYou',  card:'all',  t:'Your group, every tax', part:5, personal:1, nudge:1, ro:RO.you },
  { k:'st_mine', v:'vSt', mode:'mine', t:'Your state', part:5, personal:1, nudge:1, ro:RO.stmine },
  { k:'st_rank', v:'vSt', mode:'rank', t:'Every state, your group', part:5, personal:1, nudge:1, ro:RO.strank },
  { k:'you_bill', v:'vYou', card:'bill', t:'Your federal taxes, 2026', part:5, personal:1, nudge:1, ro:RO.you },
  { k:'st_inc', v:'vSt', mode:'inc', t:'Your state income tax', part:5, personal:1, nudge:1, ro:RO.stinc }
];
const IX = Object.fromEntries(STEPS.map((c, i) => [c.k, i]));
function activeG() { return state.pin != null ? state.pin : state.hl; }
function refreshReadout() {
  const s = state.step, C = STEPS[s], v = C.v;
  if (v === 'vLayers') {
    const gi = state.ipin != null ? state.ipin : state.ihl;
    if (gi != null) return setReadout(itepText(ITEP[gi]));
    if (state.you) return setReadout(itepText(ITEP[state.you.itep]) + ' (your group)');
    return setReadout(C.ro);
  }
  if (v === 'vDef') return setReadout(DEF[state.def].src);
  if (v === 'vPay' && state.payHover) return setReadout(state.payHover);
  if (v === 'vFeel') {
    const L = FEEL[state.feel], gi = state.ipin != null ? state.ipin : state.ihl;
    if (L.itep && gi != null) return setReadout(itepText(ITEP[gi]));
    if (L.itep && state.you) return setReadout(itepText(ITEP[state.you.itep]) + ' (your group)');
    return setReadout(L.src);
  }
  if (v === 'vGap') { const w = state.wpin != null ? state.wpin : state.whl; return setReadout(w != null ? gapText(w) : C.ro); }
  if (v === 'vWealth') {
    const w = state.wpin != null ? state.wpin : state.whl;
    return setReadout(w != null ? wealthText(w, C.mode) : C.ro);
  }
  if (v === 'vYard') return setReadout(C.ro);
  if (v === 'vHalf') { const gi = state.ipin != null ? state.ipin : state.ihl; return setReadout(gi != null ? itepText(ITEP[gi]) : C.ro); }
  if (v === 'vSt') return setReadout(C.ro);
  if (v === 'vBrk' || v === 'vPay' || v === 'vGain' || v === 'vNw' || v === 'vYou') return setReadout(v === 'vYou' && !state.you ? 'Enter an income above to mark your group and your dot.' : C.ro);
  const g = activeG(), sc = v === 'vScale';
  if (g != null) return setReadout(sc ? scaleText(bands[g]) : irsText(bands[g]));
  if (state.you) return setReadout((sc ? scaleText(state.you.b) : irsText(state.you.b)) + ' (your group)');
  setReadout(C.ro);
}
function applyHl() {
  const g = activeG();
  $$('[data-g]').forEach(e => {
    const on = g != null && +e.dataset.g === g;
    e.classList.toggle('dim', g != null && !on);
    if (e.classList.contains('row')) { e.classList.toggle('hl', on); e.setAttribute('aria-pressed', String(state.pin === +e.dataset.g)); }
  });
  $$('.legend button[data-g]').forEach(b => b.setAttribute('aria-pressed', String(g === +b.dataset.g)));
  const ig = state.ipin != null ? state.ipin : state.ihl;
  $$('[data-ig]').forEach(e => {
    const on = ig != null && +e.dataset.ig === ig;
    e.classList.toggle('dim', ig != null && !on);
    e.classList.toggle('hl', on);
    e.setAttribute('aria-pressed', String(state.ipin === +e.dataset.ig));
  });
  const w = state.wpin != null ? state.wpin : state.whl;
  $$('[data-w]').forEach(e => {
    const on = w != null && +e.dataset.w === w;
    e.classList.toggle('dim', w != null && !on);
    if (e.tagName === 'BUTTON' || e.getAttribute('role') === 'button') e.setAttribute('aria-pressed', String(state.wpin === +e.dataset.w));
  });
  refreshReadout();
}
function wireHover(container, attr, hlKey, pinKey) {
  container.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest('[' + attr + ']'); if (!t || !container.contains(t)) return;
    state[hlKey] = +t.getAttribute(attr); applyHl();
  });
  container.addEventListener('pointerleave', () => { state[hlKey] = null; applyHl(); });
  container.addEventListener('click', e => {
    const t = e.target.closest('[' + attr + ']'); if (!t) return;
    const v = +t.getAttribute(attr);
    state[pinKey] = state[pinKey] === v ? null : v; state[hlKey] = null; applyHl();
  });
  container.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target.closest('.row[' + attr + ']'); if (!t) return;
    e.preventDefault(); t.click();
  });
}
['#rowsB', '#rowsS', '#dotsGrid', '#potInc', '#potTax'].forEach(s => wireHover($(s), 'data-g', 'hl', 'pin'));
wireHover($('#rowsL'), 'data-ig', 'ihl', 'ipin');
wireHover($('#rowsF'), 'data-ig', 'ihl', 'ipin');
wireHover($('#bills'), 'data-ig', 'ihl', 'ipin');
wireHover($('#vWealth'), 'data-w', 'whl', 'wpin');
wireHover($('#vGap'), 'data-w', 'whl', 'wpin');

/* ---------- legend + titles per step ---------- */
const legendEl = $('#legend');
const sw = (c, t) => `<span><i style="background:var(${c})"></i>${t}</span>`;
function setLegend(s) {
  const C = STEPS[s], v = C.v;
  legendEl.className = 'legend';
  if (v === 'vBars') legendEl.innerHTML = C.mode === 'tax' ? sw('--tax', 'Share of all federal income tax paid') : C.mode === 'both' ? sw('--inc', 'Share of income earned') + sw('--tax', 'Share of tax paid') : sw('--tax', 'Pays more than its share of income') + sw('--slate', 'Pays less');
  else if (v === 'vDef') legendEl.innerHTML = sw('--inc', 'Share of income earned') + sw('--tax', 'Share of tax paid');
  else if (v === 'vDots') {
    legendEl.innerHTML = bands.map(b => `<button type="button" data-g="${b.i}" aria-pressed="false"><i style="background:var(--g${b.i})"></i>${b.name}</button>`).join('') + '<span><i class="ring"></i>You</span>';
    $$('button', legendEl).forEach(b => b.addEventListener('click', () => { const x = +b.dataset.g; state.pin = state.pin === x ? null : x; applyHl(); }));
  }
  else if (v === 'vScale') legendEl.innerHTML = sw('--inc', 'Income kept after income tax') + sw('--tax', 'Income tax paid');
  else if (v === 'vLayers') legendEl.innerHTML = sw('--tax', 'Federal (income, payroll, corporate, excise)') + (state.layers === 'all' ? sw('--sl', 'State and local') : '');
  else if (v === 'vBrk') legendEl.innerHTML = sw('--tax', 'Tax in this bracket') + '<span><i style="background:color-mix(in srgb,var(--tax) 14%,var(--surface))"></i>Room left in the bracket</span>';
  else if (v === 'vPay') legendEl.innerHTML = sw('--tax', 'Your share of payroll tax, as a percent of pay') + '<span><i class="ring"></i>Your pay</span>';
  else if (v === 'vFeel') legendEl.innerHTML = sw('--sl', 'State, local, sales and excise taxes') + sw('--tax', 'Federal and payroll taxes') + '<span><i class="ring"></i>You</span>';
  else if (v === 'vGain') legendEl.innerHTML = sw('--inc', 'Kept') + sw('--tax', 'Income tax');
  else if (v === 'vWealth') legendEl.innerHTML = C.mode === 'who'
    ? '<span><i style="box-shadow:inset 0 0 0 1.5px var(--slate)"></i>Share of households</span>' + sw('--wl', 'Share of household wealth')
    : sw('--inc', 'Share of income') + sw('--tax', 'Share of income tax') + sw('--wl', 'Share of wealth');
  else if (v === 'vGap') legendEl.innerHTML = sw('--wl', "1 coin = average bottom-half household's wealth");
  else if (v === 'vTopW') legendEl.innerHTML = sw('--wl', 'Each dot is 1 coin');
  else if (v === 'vTopR') legendEl.innerHTML = sw('--tax', 'Income tax as a share of income');
  else if (v === 'vTopC') legendEl.innerHTML = sw('--tax', 'Measured against income') + sw('--wl', 'Measured against wealth');
  else if (v === 'vNw') legendEl.innerHTML = sw('--wl', 'Median') + '<span><i style="background:color-mix(in srgb,var(--wl) 32%,var(--surface));box-shadow:inset 0 0 0 1.5px var(--wl)"></i>Mean</span>';
  else if (v === 'vYard') legendEl.innerHTML = sw('--sl', 'Lower incomes') + sw('--slate', 'Middle') + sw('--tax', 'Top 1%');
  else if (v === 'vHalf') legendEl.innerHTML = sw('--sl', 'State and local') + (C.mode === 'all' ? sw('--tax', 'Federal') : '') + '<span><i style="background:var(--line)"></i>Kept</span>';
  else if (v === 'vSt') legendEl.innerHTML = C.mode === 'mine' ? sw('--sl', 'Your state') + sw('--slate', 'U.S. average') + '<span><i class="ring"></i>Your group</span>'
    : sw(C.mode === 'inc' ? '--tax' : '--sl', 'Each state') + '<span><i class="ring"></i>Your state</span>';
  else legendEl.innerHTML = '<span><i class="ring"></i>You</span>';
}
