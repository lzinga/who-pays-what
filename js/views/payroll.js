'use strict';
/* ---------- build: payroll and the Social Security cap (step 9) ---------- */
const PAY_MAX = 1e6, PAY_Y = .09;
const payChart = $('#payChart'), paySvg = $('#paySvg'), payDot = $('#payDot'), payCross = $('#payCross'), calFill = $('#calFill');
const payRate = inc => payroll(inc).total / inc;
const NS = 'http://www.w3.org/2000/svg';
let payLine = null, payLen = 0;
[0, .02, .04, .06, .08].forEach(v => {
  const y = el('span', 'pay-y', v === 0 ? '0' : (v * 100) + '%'); y.style.top = (1 - v / PAY_Y) * 100 + '%'; payChart.appendChild(y);
});
[[0, '$0', 'l'], [.25, '$250K', ''], [.5, '$500K', ''], [.75, '$750K', ''], [1, '$1M', 'r']].forEach(([x, t, c]) => {
  const s = el('span', 'pay-x ' + c, t); s.style.left = x * 100 + '%'; payChart.appendChild(s);
});
const payCapLbl = el('span', 'pay-cap', 'Cap: ' + full(SS_CAP)); payCapLbl.style.left = `calc(${SS_CAP / PAY_MAX * 100}% + 6px)`; payChart.appendChild(payCapLbl);
function buildPay() {
  const W = payChart.clientWidth, H = payChart.clientHeight; if (!W || !H) return false;
  const X = v => v / PAY_MAX * W, Y = r => H - r / PAY_Y * H;
  const xs = new Set(); for (let v = 20000; v <= PAY_MAX; v += 10000) xs.add(v); xs.add(SS_CAP); xs.add(ADD_MED_AT);
  let d = `M0,${Y(.0765).toFixed(1)}`;
  [...xs].sort((a, b) => a - b).forEach(v => { d += ` L${X(v).toFixed(1)},${Y(payRate(v)).toFixed(1)}`; });
  let g = '';
  [.02, .04, .06, .08].forEach(v => { g += `<line class="gl" x1="0" x2="${W}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/>`; });
  g += `<line class="base" x1="0" x2="${W}" y1="${H}" y2="${H}"/><line class="capln" x1="${X(SS_CAP).toFixed(1)}" x2="${X(SS_CAP).toFixed(1)}" y1="0" y2="${H}"/>`;
  paySvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  paySvg.innerHTML = g + `<path class="area" d="${d} L${W},${H} L0,${H} Z"/><path class="line" d="${d}"/>`;
  payLine = $('.line', paySvg); payLen = payLine.getTotalLength();
  payLine.style.strokeDasharray = payLen;
  payLine.style.strokeDashoffset = payChart.classList.contains('draw') ? 0 : payLen;
  return true;
}
function drawPay() {
  if (!payLine && !buildPay()) return;
  payChart.classList.remove('draw');
  payLine.style.transition = 'none'; payLine.style.strokeDashoffset = payLen; void payLine.getBoundingClientRect();
  payLine.style.transition = reduce ? 'none' : 'stroke-dashoffset 1.5s cubic-bezier(.22,1,.36,1)';
  payLine.style.strokeDashoffset = 0; payChart.classList.add('draw');
}
function updPay() {
  const inc = eff(), p = payroll(inc), rate = p.total / inc;
  setNum($('#payBig'), rate * 100, v => v.toFixed(2) + '%');
  $('#paySub').innerHTML = `of <b>${full(inc)}</b> in pay goes to payroll tax: ${approx(p.ss)} Social Security + ${approx(p.med + p.add)} Medicare. Your employer separately pays a matching ${approx(p.ss + p.med)} (all but the extra 0.9%).`;
  payDot.style.left = (Math.min(inc, PAY_MAX) / PAY_MAX * 100) + '%';
  payDot.style.top = ((1 - rate / PAY_Y) * 100) + '%';
  const f = Math.min(1, SS_CAP / inc);
  calFill.style.width = (f * 100) + '%';
  $('#calTxt').innerHTML = inc <= SS_CAP
    ? 'Social Security tax comes out of every paycheck, all year.'
    : `Social Security tax stops around <b>${capDate(inc)}</b>, once pay passes ${full(SS_CAP)}. The rest of the year, none comes out.`;
}
function zeroPay() { payChart.classList.remove('draw'); calFill.style.width = '0%'; $('#payBig')._cur = 0; if (payLine) { payLine.style.transition = 'none'; payLine.style.strokeDashoffset = payLen; } }
payChart.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const r = payChart.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1);
  const v = Math.max(5000, Math.round(x * PAY_MAX / 1000) * 1000), p = payroll(v);
  payCross.style.left = (x * 100) + '%'; payChart.classList.add('hov');
  state.payHover = `At <b>${full(v)}</b> in pay: <b>${pct(p.total / v * 100, 2)}</b> goes to payroll tax (${approx(p.total)} a year).`;
  refreshReadout();
});
payChart.addEventListener('pointerleave', () => { payChart.classList.remove('hov'); state.payHover = null; refreshReadout(); });
