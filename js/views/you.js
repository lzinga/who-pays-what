'use strict';
/* ---------- you view (step 14) ---------- */
const chips = $('#chips'), youOut = $('#youOut'), chipsLbl = $('#chipsLbl'), chipsWrap = $('#chipsWrap');
[30000, 60000, 100000, 250000, 1000000].forEach(v => {
  const b = el('button', '', full(v)); b.type = 'button';
  b.addEventListener('click', () => { incInput.value = fmtInt(v); setIncome(v, 'chip'); });
  chips.appendChild(b);
});
function renderYou(swap) {
  const C = STEPS[state.step], card = C.card || 'irs', real = state.income, n = eff();
  chipsLbl.textContent = real ? 'Try another income:' : 'Or tap an example:';
  chipsWrap.hidden = card !== 'irs';
  youOut.dataset.card = card;
  const ex = real ? '' : `Example, ${full(n)}: `, lead = t => real ? t.charAt(0).toUpperCase() + t.slice(1) : ex + t;
  let h = '';
  if (card === 'irs') {
    const y = real ? state.you : locate(n), b = y.b;
    h = `<div class="card"><h3>${lead('on IRS tax returns (2023)')}</h3>
      <p class="big">${b.name} <small>${b.range}</small></p>
      <p>${real ? 'Higher' : 'That is higher'} than about ${y.above} of every 100 returns. This group earns ${pct(b.inc)} of all income, pays ${pct(b.tx)} of federal income tax, and its average income-tax rate is ${pct(b.rate)}.</p></div>
      ${real ? '' : '<p class="fine">Enter your income above to see your own group.</p>'}`;
  } else if (card === 'all') {
    const g = ITEP[locateItep(n)], fed = n * g.fed / 100, sl = n * g.sl / 100, tot = n * g.tot / 100;
    h = `<div class="card"><h3>${lead('counting every tax (ITEP, 2024)')}</h3>
      <p class="big">${g.n} <small>${g.r}</small></p>
      <div class="split" role="img" aria-label="${pct(g.fed)} federal, ${pct(g.sl)} state and local, ${pct(100 - g.tot)} left"><i class="sf" style="--w:${g.fed}%"></i><i class="ss" style="--w:${g.sl}%"></i><i class="sk" style="--w:${100 - g.tot}%"></i></div>
      <ul class="split-key">
        <li><i style="background:var(--tax)"></i><span>Federal taxes</span><b>${approx(fed)}</b><small>${pct(g.fed)}</small></li>
        <li><i style="background:var(--sl)"></i><span>State and local taxes</span><b>${approx(sl)}</b><small>${pct(g.sl)}</small></li>
        <li><i style="background:var(--inc)"></i><span>Left over</span><b>${approx(n - tot)}</b><small>${pct(100 - g.tot)}</small></li>
      </ul></div>
      <p class="fine">Typical rates for families in this range, so not your exact bill. Federal includes income, payroll, corporate and excise taxes.</p>`;
  } else {
    const f = state.filing, std = STD[f], taxable = Math.max(0, n - std), bf = bracketFill(taxable, f);
    const tax = bf.reduce((s, x) => s + x.tax, 0), reached = bf.filter(x => x.amt > 0), top = reached[reached.length - 1];
    const pr = payroll(n);
    h = `<div class="card"><h3>${lead('federal income tax by the 2026 brackets')}</h3>
      <p class="big">${approx(tax)} <small>${top ? pct(tax / n * 100) + ' of income' : 'under the standard deduction'}</small></p>
      <p>${top ? `Your top bracket is ${pct(top.rate * 100, 0)}, but only the dollars above ${full(top.lo)} are taxed at that rate.` : 'No federal income tax.'} (${FILING[f]}, standard deduction.)</p></div>
    <div class="card"><h3>Payroll tax, your share</h3>
      <p class="big">${approx(pr.total)} <small>${pct(pr.total / n * 100)} of pay</small></p>
      <p>${approx(pr.ss)} Social Security + ${approx(pr.med + pr.add)} Medicare.${n > SS_CAP ? ` Social Security stops after ${full(SS_CAP)} of pay, around ${capDate(n)}.` : ''}</p></div>
    <p class="fine">Group averages and 2026 rules for wages, not your bill.</p>`;
  }
  youOut.innerHTML = h;
  if (swap) {
    youOut.classList.remove('swap'); void youOut.offsetWidth; youOut.classList.add('swap');
    later(() => youOut.classList.remove('swap'), 1100);
  }
}
