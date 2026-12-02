'use strict';
/* ---------- coda: tables + copy ---------- */
$('#tblIrs').innerHTML = `<caption style="text-align:left;font-weight:700;padding:4px 0">IRS tax returns, 2023 (derived from Tax Foundation Table 1)</caption>
  <tr><th>Group</th><th>Income range (AGI)</th><th>Returns</th><th>Share of income</th><th>Share of income tax</th><th>Average rate</th><th>Avg. income</th><th>Avg. tax</th></tr>` +
  bands.map(b => `<tr><td>${b.name}</td><td>${b.range}</td><td>${fmtInt(b.ret)}</td><td>${pct(b.inc)}</td><td>${pct(b.tx)}</td><td>${pct(b.rate)}</td><td>${full(b.avgInc)}</td><td>${full(b.avgTax)}</td></tr>`).join('');
$('#tblItep').innerHTML = `<caption style="text-align:left;font-weight:700;padding:4px 0">All taxes, 2024 projection (ITEP)</caption>
  <tr><th>Group</th><th>Family income range</th><th>Share of income</th><th>Share of all taxes</th><th>Federal rate</th><th>State and local rate</th><th>Total rate</th></tr>` +
  ITEP.map(g => `<tr><td>${g.n}</td><td>${g.r}</td><td>${pct(g.inc)}</td><td>${pct(g.tx)}</td><td>${pct(g.fed)}</td><td>${pct(g.sl)}</td><td>${pct(g.tot)}</td></tr>`).join('');
$('#tblOther').innerHTML = `<caption style="text-align:left;font-weight:700;padding:4px 0">Other rates used in "Who feels each tax more?" (percent of income)</caption>
  <tr><th>Tax and source</th><th>Lowest 20% / bottom 20%</th><th>Middle 20%</th><th>Top 20%</th><th>Top 1%</th></tr>
  <tr><td>Sales and excise (ITEP, Who Pays? 7th ed., 2024 law)</td><td>7.0%</td><td>4.8%</td><td>n/a</td><td>1.0%</td></tr>
  <tr><td>Payroll, both halves (Tax Policy Center, 2021, via CBPP)</td><td>6.1%</td><td>n/a</td><td>5.7%</td><td>2.1%</td></tr>`;
$('#tblWealth').innerHTML = `<caption style="text-align:left;font-weight:700;padding:4px 0">Income, income tax and wealth for matching slices</caption>
  <tr><th>Group</th><th>Net worth range (approx.)</th><th>Share of income (IRS 2023)</th><th>Share of income tax (IRS 2023)</th><th>Share of wealth (Fed, Q2 2026)</th></tr>` +
  WG.map(w => `<tr><td>${w.n}</td><td>${w.r}</td><td>${pct(w.inc)}</td><td>${pct(w.tx)}</td><td>${pct(w.wl)}</td></tr>`).join('');
$('#tblAge').innerHTML = `<caption style="text-align:left;font-weight:700;padding:4px 0">Family net worth by age, 2025 (Fed SCF, 2025 dollars)</caption>
  <tr><th>Age group</th><th>Median</th><th>Mean</th><th>Mean ÷ median</th></tr>` +
  AGE.map(a => `<tr><td>${a.k}</td><td>${fmtK(a.med)}</td><td>${fmtK(a.mean)}</td><td>${(a.mean / a.med).toFixed(1)}×</td></tr>`).join('');



/* ---------- same numbers, different headlines ---------- */
const topRate = inc => { const t = Math.max(0, inc - STD.single); let r = 0; BRK.single.forEach(([lo, rt]) => { if (t > lo) r = rt; }); return r * 100; };
const b0 = bands[0], b5 = bands[5], lowest = ITEP[ITEP.length - 1], topI = ITEP[0];
const pr = v => payroll(v).total / v * 100;
const usd = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + ' million' : v >= 1e4 ? '$' + fmtInt(Math.round(v / 1000) * 1000) : '$' + fmtInt(Math.round(v / 100) * 100);
const LENSES = [
  { h: `The top 1% paid ${pct(b0.tx)} of federal income tax.`, m: 'A share of one tax',
    bars: [['Share of income tax paid', b0.tx, 1, '--tax'], ['Share of income earned', b0.inc, 0, '--inc']],
    what: `Out of every $100 of federal income tax the IRS collected in 2023, the top 1% of returns paid $${b0.tx.toFixed(0)}.`,
    out: `How much of the income they earned: ${pct(b0.inc)}. Divided by its income share, the top 1% paid about ${(b0.tx / b0.inc).toFixed(1)} times its share. It also leaves out every other tax.` },
  { h: `The average top 1% return paid about ${usd(b0.avgTax)} in federal income tax. The average bottom-half return paid about ${usd(b5.avgTax)}.`, m: 'Dollars per return',
    bars: [['Average top 1% income tax', b0.avgTax, 1, '--tax', money], ['Average top 1% income', b0.avgInc, 0, '--inc', money]],
    what: 'The dollar amount of federal income tax on a typical return in each group, 2023.',
    out: `How big the income was. The average top 1% return reported about ${usd(b0.avgInc)}, so ${usd(b0.avgTax)} is ${pct(b0.rate, 0)} of it. The bottom half's ${usd(b5.avgTax)} is ${pct(b5.rate, 0)} of about ${usd(b5.avgInc)}.` },
  { h: `The top 1% paid ${Math.round(b0.rate)} cents of each dollar it earned in federal income tax. The bottom half paid about ${Math.round(b5.rate)} cents.`, m: 'A rate on income',
    bars: [['Top 1%, income tax rate', b0.rate, 1, '--tax'], ['Bottom half, income tax rate', b5.rate, 1, '--tax']],
    what: 'Income tax as a share of adjusted gross income on the average return, 2023. Closest to how heavy the tax feels.',
    out: `Every tax except the income tax, and the refundable part of credits like the EITC. It also doesn't say how much money each group's tax adds up to. The bottom half earned only ${pct(b5.inc)} of the income.` },
  { h: `Counting every tax, the top 1% paid ${pct(topI.tx)} of taxes on ${pct(topI.inc)} of income.`, m: 'Shares of all taxes',
    bars: [['Share of all taxes', topI.tx, 1, '--tax'], ['Share of income', topI.inc, 1, '--inc'], ['Top 1%, all taxes as a share of its income', topI.tot, 0, '--tax'], ['Lowest fifth, same measure', lowest.tot, 0, '--tax']],
    what: 'Federal, state and local taxes together, as a share of the total, in ITEP’s 2024 projection.',
    out: `A share can look small even when the rate is high, because the top 1% also earns a big share of the income. Its rate is ${pct(topI.tot, 0)} against ${pct(lowest.tot, 0)} for the lowest fifth.` },
  { h: `The lowest fifth pays more of its income in state and local taxes (${pct(lowest.sl)}) than the top 1% (${pct(topI.sl)}).`, m: 'One layer of taxes',
    bars: [['Lowest fifth, state and local', lowest.sl, 1, '--sl'], ['Top 1%, state and local', topI.sl, 1, '--sl'], ['Lowest fifth, federal', lowest.fed, 0, '--tax'], ['Top 1%, federal', topI.fed, 0, '--tax']],
    what: 'State and local taxes only, as a share of family income (ITEP, 2024 projection).',
    out: `The federal taxes, which more than reverse it: ${pct(lowest.fed)} for the lowest fifth and ${pct(topI.fed)} for the top 1%. It also leaves out benefits, which are larger at lower incomes.` },
  { h: `The top 1% holds ${pct(WG[0].wl)} of U.S. household wealth. The bottom half holds ${pct(WG[3].wl)}.`, m: 'Wealth, not income',
    bars: [['Top 1% share of wealth', WG[0].wl, 1, '--wl'], ['Bottom half share of wealth', WG[3].wl, 1, '--wl'], ['Top 1% share of income', WG[0].inc, 0, '--inc'], ['Top 1% share of income tax', WG[0].tx, 0, '--tax']],
    what: 'What households own minus what they owe, Federal Reserve, Q2 2026.',
    out: `Wealth builds up over a lifetime, so age matters: the median family under 35 has ${fmtK(AGE[1].med)} and the median family aged 65 to 74 has ${fmtK(AGE[5].med)}. It also isn't income, and the income tax does not tax wealth itself.` },
  { h: `A $1 million earner pays a lower payroll-tax rate (${pct(pr(1e6), 2)}) than a $100,000 earner (${pct(pr(1e5), 2)}).`, m: 'One tax, one worker',
    bars: [['$1 million earner, payroll tax rate', pr(1e6), 1, '--tax', v => pct(v, 2)], ['$100,000 earner, payroll tax rate', pr(1e5), 1, '--tax', v => pct(v, 2)], ['$1 million earner, top income tax bracket', topRate(1e6), 0, '--tax'], ['$100,000 earner, top income tax bracket', topRate(1e5), 0, '--tax']],
    what: 'The employee’s share of Social Security and Medicare tax on wages, 2026 rules.',
    out: `The income tax, where the $1 million earner's top bracket is ${pct(topRate(1e6), 0)} and the $100,000 earner's is ${pct(topRate(1e5), 0)}. It also leaves out the cap's other side: Social Security benefits are figured only on earnings up to the cap.` }
];
(function () {
  const host = $('#lensList'); if (!host) return;
  LENSES.forEach((L, i) => {
    const max = Math.max(...L.bars.filter(b => b[1] != null).map(b => b[1]));
    const bars = L.bars.filter(b => b[1] != null).map(([lab, v, used, col, f]) => `
      <div class="lb ${used ? 'used' : 'left'}"><span class="lb-l">${lab}</span><span class="lb-t"><i style="--w:${(v / max * 100).toFixed(1)}%;--c:var(${col})"></i></span><span class="lb-v">${f ? f(v) : pct(v)}</span></div>`).join('');
    const d = el('details', 'lens');
    d.name = 'lens'; d.style.viewTransitionName = 'lens' + i;
    d.innerHTML = `<summary><span class="lens-h">${L.h}</span><span class="lens-m">${L.m}</span></summary>
      <div class="lens-b"><div class="lbars">${bars}</div>
      <p><b>What it measures.</b> ${L.what}</p><p><b>What it leaves out.</b> ${L.out}</p></div>`;
    host.appendChild(d);
  });
  $$('summary', host).forEach(s => s.addEventListener('click', e => {
    if (!document.startViewTransition || reduce) return;
    e.preventDefault(); const d = s.parentElement, o = !d.open;
    document.startViewTransition(() => { $$('details', host).forEach(x => { x.open = false; }); d.open = o; });
  }));
})();
