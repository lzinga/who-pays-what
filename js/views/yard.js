'use strict';
/* ---------- who feels it most: four yardsticks, three groups on a less → more scale ---------- */
const dK = v => v >= 1e5 ? '$' + Math.round(v / 1000) + 'K' : v >= 1e4 ? '$' + (v / 1000).toFixed(1) + 'K' : '$' + Math.round(v / 10) * 10;
const lg = v => Math.log10(v);
// lo/hi: axis ends; pos(v) maps a value to 0–100. Groups: lower, middle, top 1%.
const YARDS = [
  { k: 'Dollars paid', sub: 'federal income tax per return, 2023', lo: 100, hi: 1e6, log: 1,
    g: [['Bottom 50%', bands[5].avgTax], ['Middle 25%', bands[4].avgTax], ['Top 1%', bands[0].avgTax]], f: dK, most: 'Top 1%' },
  { k: 'Share of income', sub: 'every federal, state and local tax', lo: 0, hi: 40,
    g: [['Lowest 20%', ITEP[6].tot], ['Middle 20%', ITEP[4].tot], ['Top 1%', ITEP[0].tot]], f: v => pct(v, 0), most: 'Top 1%' },
  { k: 'State and local', sub: 'share of income', lo: 0, hi: 16,
    g: [['Lowest 20%', ITEP[6].sl], ['Middle 20%', ITEP[4].sl], ['Top 1%', ITEP[0].sl]], f: v => pct(v), most: 'Lowest 20%' },
  { k: 'Of a raise', sub: 'cents of each extra $1 lost to taxes and smaller benefits', lo: 0, hi: 70,
    g: [['Low-income', 31, [20, 65]], ['Middle', 29.65], ['Top 1%', 39.35]], f: v => Math.round(v) + '¢', most: 'Depends' }
];
const yards = $('#yards');
yards.innerHTML = YARDS.map((y, r) => {
  const pos = v => y.log ? (lg(v) - lg(y.lo)) / (lg(y.hi) - lg(y.lo)) * 100 : (v - y.lo) / (y.hi - y.lo) * 100;
  const order = y.g.map((g, i) => [g[1], i]).sort((a, b) => a[0] - b[0]);
  // alternate labels above/below; when two labels in one lane sit close, anchor them away from each other
  const lane = {}, anc = {}; order.forEach(([, i], k) => { lane[i] = k % 2; });
  const P = i => (y.log ? (lg(y.g[i][1]) - lg(y.lo)) / (lg(y.hi) - lg(y.lo)) : (y.g[i][1] - y.lo) / (y.hi - y.lo)) * 100;
  [0, 1].forEach(L => { const pts = order.filter(([, i]) => lane[i] === L).map(([, i]) => i);
    for (let k = 1; k < pts.length; k++) if (P(pts[k]) - P(pts[k - 1]) < 22) { anc[pts[k - 1]] = ' al'; anc[pts[k]] = ' ar'; } });
  const most = y.most === 'Depends' ? '' : y.most;
  return `<div class="yard" data-r="${r}">
    <div class="yard-h"><b>${y.k}</b><span>${y.sub}</span><em class="yard-most">${most ? 'Feels it most: ' + most : 'Feels it most: depends'}</em></div>
    <div class="yard-track"><span class="yt-less">less</span><span class="yt-more">more</span>
      ${y.g.map(([n, v, rng], i) => `${rng ? `<i class="yard-rng" style="left:${pos(rng[0])}%;width:${pos(rng[1]) - pos(rng[0])}%"></i>` : ''}
      <span class="yard-pt${n === most || (!most && n === 'Top 1%') ? ' hot' : ''}${n === 'Top 1%' ? ' top' : n.startsWith('Mid') ? ' mid' : ' low'} l${lane[i]}${anc[i] || ''}" style="--x:${pos(v).toFixed(1)}%"><i></i><span>${n} <b>${y.f(v)}</b>${rng ? ' <small>avg</small>' : ''}</span></span>`).join('')}
    </div></div>`;
}).join('');
function setYard(n) {
  $$('.yard', yards).forEach((y, r) => { y.classList.toggle('in', r <= n); y.classList.toggle('cur', r === n); });
}
function zeroYard() { $$('.yard', yards).forEach(y => y.classList.remove('in', 'cur')); }
