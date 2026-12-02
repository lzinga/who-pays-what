'use strict';
const calmOn = () => document.documentElement.classList.contains('calm');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileMQ = matchMedia('(max-width: 899px)');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- data ---------- */
// IRS tax year 2023, cumulative groups (Tax Foundation Table 1): [returns, AGI $M, income tax $M]
const CUM = [[1530764,3134629,823411],[7653822,5534636,1271576],[15307644,7233902,1512724],[38269111,10413281,1850817],[76538222,13323863,2074501],[153076443,15196869,2144411]];
const TOT = CUM[5];
const NAMES = ['Top 1%','Next 4%','Next 5%','Next 15%','Next 25%','Bottom 50%'];
const RANGES = ['$675,602 and up','$272,209 – $675,602','$187,608 – $272,209','$105,604 – $187,608','$53,801 – $105,604','Under $53,801'];
const SHORT = ['$675,602+','$272,209+','$187,608+','$105,604+','$53,801+','under $53,801'];
const LO = [675602,272209,187608,105604,53801,0];
const HI = [Infinity,675602,272209,187608,105604,53801];
const POP = [1,4,5,15,25,50];
const bands = NAMES.map((name, i) => {
  const a = CUM[i], b = i ? CUM[i-1] : [0,0,0];
  const ret = a[0]-b[0], agi = a[1]-b[1], tax = a[2]-b[2];
  return { i, name, range: RANGES[i], short: SHORT[i], lo: LO[i], hi: HI[i], pop: POP[i], ret, agi, tax,
    inc: agi/TOT[1]*100, tx: tax/TOT[2]*100, rate: tax/agi*100,
    avgInc: agi*1e6/ret, avgTax: tax*1e6/ret, ratio: (tax/TOT[2])/(agi/TOT[1]) };
});
// ITEP, 2024 projection: share of family income, share of all taxes, federal rate, state+local rate, total rate
const ITEP = [
  { n:'Top 1%',      r:'$771,100 and up', s:'$771,100+',     lo:771100, inc:20.1, tx:23.9, fed:25.5, sl:9.2,  tot:34.8 },
  { n:'Next 4%',     r:'$308,600 – $771,100', s:'$308,600+', lo:308600, inc:16.3, tx:16.8, fed:21.5, sl:8.6,  tot:30.1 },
  { n:'Next 15%',    r:'$147,300 – $308,600', s:'$147,300+', lo:147300, inc:25.5, tx:25.1, fed:19.0, sl:9.9,  tot:28.8 },
  { n:'Fourth 20%',  r:'$86,800 – $147,300', s:'$86,800+',  lo:86800,  inc:19.0, tx:17.6, fed:16.1, sl:11.1, tot:27.2 },
  { n:'Middle 20%',  r:'$51,500 – $86,800', s:'$51,500+',   lo:51500,  inc:11.2, tx:10.1, fed:15.0, sl:11.5, tot:26.4 },
  { n:'Second 20%',  r:'$27,100 – $51,500', s:'$27,100+',   lo:27100,  inc:6.3,  tx:4.8,  fed:10.0, sl:12.2, tot:22.2 },
  { n:'Lowest 20%',  r:'Under $27,100', s:'under $27,100',       lo:0,      inc:2.6,  tx:1.5,  fed:3.6,  sl:13.5, tot:17.1 }
];
const DEF = [
  { k:'Federal income tax only', short:'Income tax only', src:'Federal income tax only: IRS tax returns, 2023, via Tax Foundation. Income is adjusted gross income.', inc: bands[0].inc, tx: bands[0].tx },
  { k:'All federal taxes', short:'All federal taxes', src:'All federal taxes: Congressional Budget Office, 2023. Households, income before transfers and taxes. CBO reports whole percents.', inc:16, tx:26 },
  { k:'All federal, state and local taxes', short:'Every tax', src:'Every tax: ITEP, 2024 projection. Families, with ITEP’s broader income measure. ITEP leans left; its model counts employer payroll and corporate taxes.', inc:20.1, tx:23.9 }
];

// 2026 rules (IRS Rev. Proc. 2025-32 via Tax Foundation; SSA for the wage base)
const EX = 75000;
const STD = { single: 16100, joint: 32200 };
const FILING = { single: 'single', joint: 'married filing jointly' };
const BRK = {
  single: [[0,.10],[12400,.12],[50400,.22],[105700,.24],[201775,.32],[256225,.35],[640600,.37]],
  joint:  [[0,.10],[24800,.12],[100800,.22],[211400,.24],[403550,.32],[512450,.35],[768700,.37]]
};
const LTCG = { single: [49450, 545500], joint: [98900, 613700] };   // top of the 0% band, top of the 15% band (taxable income)
const SS_CAP = 184500, SS_RATE = .062, MED_RATE = .0145, ADD_MED = .009, ADD_MED_AT = 200000;

// Wealth groups: IRS income slices re-cut to match the Fed's wealth groups. Wealth shares: Fed DFA, Q2 2026.
const WG = [
  { n:'Top 1%',     r:'about $15 million and up', s:'$15M and up',  inc: bands[0].inc, tx: bands[0].tx, wl:32.5, hh:1, g:0, match:'top 1%' },
  { n:'Next 9%',    r:'about $2.7M to $15M', s:'$2.7M to $15M',       inc: bands[1].inc + bands[2].inc, tx: bands[1].tx + bands[2].tx, wl:36.4, hh:9, g:2, match:'next 9%' },
  { n:'Next 40%',   r:'about $286K to $2.7M', s:'$286K to $2.7M',      inc: bands[3].inc + bands[4].inc, tx: bands[3].tx + bands[4].tx, wl:28.8, hh:40, g:4, match:'next 40%' },
  { n:'Bottom 50%', r:'under about $286K', s:'under $286K',         inc: bands[5].inc, tx: bands[5].tx, wl:2.3, hh:50, g:5, match:'bottom 50%' }
];
// Fed Survey of Consumer Finances, 2025: median and mean family net worth, thousands of 2025 dollars
const AGE = [
  { k:'All', lbl:'all families', med:215.9, mean:1241.5 },
  { k:'Under 35', lbl:'families under 35', med:33.0, mean:135.4 },
  { k:'35–44', lbl:'families aged 35 to 44', med:155.6, mean:681.9 },
  { k:'45–54', lbl:'families aged 45 to 54', med:253.7, mean:1244.5 },
  { k:'55–64', lbl:'families aged 55 to 64', med:411.9, mean:1878.0 },
  { k:'65–74', lbl:'families aged 65 to 74', med:431.3, mean:1897.6 },
  { k:'75+', lbl:'families aged 75 and up', med:504.9, mean:1962.2 }
];

/* ---------- format helpers ---------- */
const fmtInt = n => Math.round(n).toLocaleString('en-US');
const pct = (v, d = 1) => v.toFixed(d) + '%';
const money = n => {
  if (n >= 1e6) return '$' + (n/1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e4) return '$' + Math.round(n/1e3) + 'K';
  if (n >= 1e3) return '$' + (n/1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return '$' + Math.round(n);
};
const k1 = n => n >= 1e6 ? '$' + (n/1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : n >= 1e3 ? '$' + (n/1e3).toFixed(1).replace(/\.0$/, '') + 'K' : '$' + Math.round(n);
const full = n => '$' + fmtInt(n);
const approx = n => '$' + fmtInt(n >= 2000 ? Math.round(n/100)*100 : Math.round(n/10)*10);
const mil = n => (n/1e6).toFixed(1) + ' million';
const fmtK = k => k >= 1000 ? '$' + (k/1000).toFixed(2).replace(/\.?0+$/, '') + 'M' : '$' + fmtInt(k*1000);

/* ---------- tax math (2026 rules, wages or gains for one filer, standard deduction) ---------- */
function bracketFill(taxable, f) {
  const B = BRK[f];
  return B.map(([lo, rate], i) => {
    const hi = i + 1 < B.length ? B[i+1][0] : Infinity;
    const amt = clamp(taxable - lo, 0, hi - lo);
    const cap = isFinite(hi) ? hi - lo : lo;
    return { rate, lo, hi, amt, cap, tax: amt * rate };
  });
}
const ordTax = (taxable, f) => bracketFill(taxable, f).reduce((s, x) => s + x.tax, 0);
function gainTax(amount, f) {
  const taxable = Math.max(0, amount - STD[f]), [z, fi] = LTCG[f];
  return Math.max(0, Math.min(taxable, fi) - z) * .15 + Math.max(0, taxable - fi) * .20;
}
function payroll(inc) {
  const ss = SS_RATE * Math.min(inc, SS_CAP), med = MED_RATE * inc, add = ADD_MED * Math.max(0, inc - ADD_MED_AT);
  return { ss, med, add, total: ss + med + add };
}
const capDate = inc => {
  const day = Math.max(1, Math.round(SS_CAP / inc * 365));
  return new Date(2026, 0, day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
};

/* ---------- state ---------- */
const state = { step: 0, first: true, income: null, you: null, lastIdx: -1,
  hasEntered: false, cleared: false, nudges: {}, filing: 'single',
  hl: null, pin: null, ihl: null, ipin: null, whl: null, wpin: null,
  layers: 'fed', def: 0, feel: 0, axis: 30000, scaleP: 0, age: 0, payHover: null };
const eff = () => state.income || EX;
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

// number that counts to its new value
function setNum(node, to, fmt, dur = 600) {
  const from = node._cur != null ? node._cur : to;
  cancelAnimationFrame(node._raf);
  if (reduce || from === to) { node._cur = to; node.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    node._cur = from + (to - from) * e; node.textContent = fmt(node._cur);
    if (k < 1) node._raf = requestAnimationFrame(step);
  };
  node._raf = requestAnimationFrame(step);
}

/* ---------- locating the user ---------- */
function locate(inc) {
  const i = bands.findIndex(b => inc >= b.lo);
  const b = bands[i];
  const start = bands.slice(0, i).reduce((s, x) => s + x.pop, 0);
  let frac;
  if (i === 0) frac = 1;
  else if (b.lo === 0) frac = Math.min(1, inc / b.hi);
  else frac = Math.log(inc / b.lo) / Math.log(b.hi / b.lo);
  frac = clamp(frac, 0, 1);
  const topPct = i === 0 ? 1 : start + (1 - frac) * b.pop;
  const idx = start + Math.min(b.pop - 1, Math.floor((1 - frac) * b.pop));
  const above = Math.max(1, Math.min(99, Math.round(100 - topPct)));
  return { i, b, idx, above };
}
const locateItep = inc => ITEP.findIndex(g => inc >= g.lo);
