'use strict';
/* ---------- build: gains (step 11) ---------- */
const rowsG = $('#rowsG'), gainRows = [];
[['As a paycheck', 'wage brackets'], ['As a gain you sold', 'held over a year'], ['As a gain not sold', 'still on paper']].forEach(([n, s], i) => {
  const r = el('div', 'row' + (i === 2 ? ' unsold' : ''));
  r.innerHTML = `<div class="lab"><b>${n}</b><small>${s}</small></div>
    <div class="track clip"><div class="seg keep" style="width:0"></div><div class="seg taxs" style="width:0"></div></div>
    <div class="end"><span class="n"></span><small></small></div>`;
  rowsG.appendChild(r); gainRows.push(r);
});
function updGain() {
  const amt = eff(), f = state.filing;
  const t = [ordTax(Math.max(0, amt - STD[f]), f), gainTax(amt, f), 0];
  $('#gainBig').innerHTML = `${full(amt)}<small>${state.income ? 'your income' : 'example'}, three ways. Orange is kept, blue is income tax.</small>`;
  gainRows.forEach((r, i) => {
    const rate = t[i] / amt;
    $('.seg.keep', r).style.width = ((1 - rate) * 100) + '%';
    $('.seg.taxs', r).style.left = ((1 - rate) * 100) + '%';
    $('.seg.taxs', r).style.width = (rate * 100) + '%';
    setNum($('.n', r), t[i], v => i === 2 ? '$0' : approx(v));
    $('small', $('.end', r)).textContent = i === 2 ? 'until sold' : pct(rate * 100);
  });
  const [z, fi] = LTCG[f];
  $('#gainFacts').textContent = `2026 long-term gains rates (${FILING[f]}, on taxable income): 0% up to ${full(z)}, 15% up to ${full(fi)}, 20% above. Not counted: payroll tax, the 3.8% investment surtax, state tax.`;
}
function zeroGain() { $$('.seg', rowsG).forEach(s => { s.style.width = '0%'; }); $$('.n', rowsG).forEach(n => { n._cur = 0; }); }
