'use strict';
/* ---------- build: the very top (three pages) ---------- */
// IRS Table 4.1, tax year 2023 (cumulative top groups)
const VT = [
  { n:'Top 1%', lo:'$675,602+', rate:26.27 }, { n:'Top 0.1%', lo:'$3.1M+', ret:153076, inc:10.06, tx:19.00, rate:26.65 },
  { n:'Top 0.01%', lo:'$16.1M+', rate:25.24 }, { n:'Top 0.001%', lo:'$78.6M+', rate:23.61 } ];
const MEANW = AGE[0].mean * 1000;                  // SCF 2025 mean family net worth
const W01 = 15.0, W09 = WG[0].wl - W01;            // Fed DFA Q2 2026: top 0.1%, rest of top 1%
const t01 = { tax: VT[1].tx / 100 * TOT[2], agi: VT[1].inc / 100 * TOT[1], ret: VT[1].ret };
const t09 = { tax: bands[0].tax - t01.tax, agi: bands[0].agi - t01.agi, ret: bands[0].ret - t01.ret };
const TOPG = [
  { n:'Bottom 50%', coins: 1, wl: WG[3].wl / 50 * MEANW, tax: bands[5].avgTax, rate: bands[5].rate },
  { n:'Rest of top 1%', coins: W09 / .9 / UNIT, wl: W09 / .9 * MEANW, tax: t09.tax * 1e6 / t09.ret, rate: t09.tax / t09.agi * 100 },
  { n:'Top 0.1%', coins: W01 / .1 / UNIT, wl: W01 / .1 * MEANW, tax: t01.tax * 1e6 / t01.ret, rate: t01.tax / t01.agi * 100 } ];
const big$ = n => n >= 1e9 ? '$' + (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? '$' + (n / 1e6).toFixed(n >= 1e8 ? 0 : 1) + 'M' : n >= 1e4 ? '$' + Math.round(n / 1e3) + 'K' : full(n);
const sqs = $('#sqs');
const coinTxt = c => c === 1 ? '1 coin' : 'about ' + fmtInt(Math.round(c / 10) * 10) + ' coins';
sqs.innerHTML = `<div class="nest" id="nest">
    <div class="nq big" data-c="${TOPG[2].coins}"><span class="nq-l"><b>Top 0.1%</b> ${coinTxt(TOPG[2].coins)}<small>≈ ${big$(TOPG[2].wl)} per household</small></span></div>
    <div class="nq mid" data-c="${TOPG[1].coins}"><span class="nq-l"><b>Rest of top 1%</b> ${coinTxt(TOPG[1].coins)}<small>≈ ${big$(TOPG[1].wl)} per household</small></span></div>
  </div>
  <div class="one"><i class="one-c"></i><span><b>Bottom 50%</b> 1 coin <small>≈ ${big$(TOPG[0].wl)} per household</small></span></div>`;
function setTopW() {
  requestAnimationFrame(() => {
    const W = sqs.clientWidth, H = sqs.clientHeight - 56, S = Math.max(120, Math.min(W, H, 560));
    const u = S / Math.sqrt(TOPG[2].coins);
    sqs.style.setProperty('--u', u.toFixed(2) + 'px'); sqs.style.setProperty('--S', S + 'px');
    const [bq, mq] = [$('.nq.big', sqs), $('.nq.mid', sqs)];
    const ms = Math.sqrt(TOPG[1].coins) * u;
    mq.style.transitionDelay = '0ms'; bq.style.transitionDelay = (reduce ? 0 : 500) + 'ms';
    mq.style.width = mq.style.height = ms + 'px'; bq.style.width = bq.style.height = S + 'px';
    sqs.classList.add('in');
  });
}
const rowsTR = $('#rowsTR');
const TR = [{ n:'Bottom 50%', lo:'under $53,801', rate: bands[5].rate }].concat(VT.map(v => ({ n:v.n, lo:v.lo, rate:v.rate })));
TR.forEach(g => {
  const r = el('div', 'row'); r.innerHTML = `<div class="lab"><b>${g.n}</b><small>${g.lo}</small></div><div class="track"><div class="bar tax" style="width:0"><span class="val">${pct(g.rate + 1e-6)}</span></div></div><div class="end"></div>`;
  rowsTR.appendChild(r);
});
function setTopR() {
  $$('.bar', rowsTR).forEach((b, i) => { b.style.transitionDelay = (reduce ? 0 : i * 90) + 'ms'; b.style.width = (TR[i].rate / 30 * 100) + '%'; });
  setNum($('#toprBig'), TOPG[2].tax, v => big$(v), 900);
  $('#toprSub').textContent = `average federal income tax per top-0.1% return in 2023, on about ${big$(t01.agi * 1e6 / t01.ret)} of income`;
}
function tcRows(host, key, ax, col, f) {
  host.innerHTML = TOPG.map(g => `<div class="tcr"><span class="tcr-l">${g.n}</span><span class="tcr-t"><i style="--w:${(g[key](g) / ax * 100).toFixed(1)}%;background:var(${col})"></i></span><b>${f(g[key](g))}</b></div>`).join('');
}
TOPG.forEach(g => { g.ri = x => x.rate; g.rw = x => x.tax / x.wl * 100; });
function setTopC() {
  tcRows($('#tcInc'), 'ri', 30, '--tax', v => pct(v));
  tcRows($('#tcWl'), 'rw', 2, '--wl', v => pct(v, 2));
  $('#tc400').innerHTML = '<b>The 400 wealthiest families:</b> about 8.2% of income in federal income tax when rising stock values are counted as income (OMB and CEA economists, 2010 to 2018). Tax Foundation cites an estimate of about 23% once corporate taxes they bear are added.';
}
function zeroTop() {
  $$('.nq', sqs).forEach(s => { s.style.width = s.style.height = '0px'; s.style.transitionDelay = '0ms'; }); sqs.classList.remove('in');
  $$('.bar', rowsTR).forEach(b => { b.style.width = '0%'; }); $('#toprBig')._cur = 0;
  $$('.tc-rows').forEach(h => { h.innerHTML = ''; });
}
addEventListener('resize', () => { if (STEPS[state.step].v === 'vTopW') setTopW(); });
