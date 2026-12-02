'use strict';
/* ---------- build: brackets (step 8) ---------- */
const rowsK = $('#rowsK');
for (let i = 0; i < 7; i++) {
  const r = el('div', 'row');
  r.innerHTML = '<div class="lab"><b></b><small></small></div><div class="track"><div class="bk" style="width:0"></div></div><div class="end"></div>';
  rowsK.appendChild(r);
}
function updBrk() {
  const inc = eff(), f = state.filing, std = STD[f], taxable = Math.max(0, inc - std), bf = bracketFill(taxable, f);
  const total = bf.reduce((s, x) => s + x.tax, 0);
  const reached = bf.filter(x => x.amt > 0), top = reached[reached.length - 1];
  $('#brkEq').innerHTML = inc > std
    ? `${full(inc)} − ${full(std)} deduction = <b>${full(taxable)}</b> taxed`
    : `${full(inc)} is under the ${full(std)} standard deduction, so <b>nothing</b> is taxed`;
  $$('.row', rowsK).forEach((r, i) => {
    const x = bf[i];
    $('b', r).textContent = pct(x.rate * 100, 0);
    $('small', r).textContent = i === 6 ? `${k1(x.lo)} and up` : `${i === 0 ? '$0' : k1(x.lo)} – ${k1(x.hi)}`;
    $('.bk', r).style.width = (x.amt <= 0 ? 0 : x.amt / x.cap * 100) + '%';
    const hasAmt = x.amt > 0;
    setNum($('.end', r), x.tax, v => hasAmt ? full(v) : '–');
    r.classList.toggle('un', !hasAmt); r.classList.toggle('topb', x === top);
  });
  if (top) {
    $('#brkTop').textContent = pct(top.rate * 100, 0);
    $('#brkTopP').textContent = top.lo === 0 ? 'Every taxed dollar is in this bracket.' : `Only the dollars above ${full(top.lo)} are taxed at this rate.`;
    setNum($('#brkTax'), total, v => approx(v));
    $('#brkTaxP').textContent = `${pct(total / inc * 100)} of your income on average, not ${pct(top.rate * 100, 0)}.`;
  } else {
    $('#brkTop').textContent = 'None';
    $('#brkTopP').textContent = 'Income is under the standard deduction.';
    setNum($('#brkTax'), 0, v => approx(v)); $('#brkTaxP').textContent = 'No federal income tax.';
  }
}
function zeroBrk() { $$('.bk', rowsK).forEach(b => { b.style.width = '0%'; }); }
