'use strict';
/* ---------- sources, lean labels and reference markers ---------- */
const LEAN = { gov: 'Government data', np: 'Nonpartisan', left: 'Left-leaning', right: 'Right-leaning', news: 'News outlet', data: 'Data site (reprints official data)', admin: 'Administration (Democratic)', acad: 'Academic research' };
const SRC = [
  ['tf23', 'right', 'https://taxfoundation.org/data/all/federal/who-pays-federal-income-taxes-tax-year-2023/', 'Tax Foundation: Summary of the Latest Federal Income Tax Data, Tax Year 2023', 'The figures are IRS data; the same numbers appear in USAFacts and IRS tables. For a left-leaning reading of the same data, see Inequality.org.', 'ips'],
  ['irs', 'gov', 'https://www.irs.gov/node/105896', 'IRS: Publication 1304 basic tables (Table 4.1)'],
  ['usafacts', 'np', 'https://usafacts.org/articles/who-pays-the-most-income-tax/', 'USAFacts: Who pays the most income tax?'],
  ['ntu', 'right', 'https://www.ntu.org/foundation/detail/who-pays-income-taxes-tax-year-2023', 'NTU Foundation: Who Pays Income Taxes, Tax Year 2023', 'Its ratio (1.86) is computed from the same IRS shares as the IRS and Tax Foundation tables.', 'irs'],
  ['ips', 'left', 'https://inequality.org/article/who-pays-federal-income-taxes/', 'Inequality.org (Institute for Policy Studies): Who Pays Federal Income Taxes?'],
  ['cbo', 'np', 'https://www.cbo.gov/publication/62792', 'Congressional Budget Office: The Distribution of Household Income, 2023'],
  ['itep24', 'left', 'https://itep.org/who-pays-taxes-in-america-in-2024/', 'ITEP: Who Pays Taxes in America in 2024', 'Its federal results line up with CBO’s nonpartisan estimates. Tax Foundation argues ITEP’s state and local method overstates how much those taxes lean on lower incomes.', 'tfwp'],
  ['itepwp', 'left', 'https://itep.org/whopays-7th-edition/', 'ITEP: Who Pays? (7th edition, all 50 states)', 'Tax Foundation’s critique says the study leaves out some progressive taxes and features of the tax code; ITEP has published rebuttals.', 'tfwp'],
  ['tfwp', 'right', 'https://taxfoundation.org/itep-who-pays-analysis/', 'Tax Foundation: “Who Pays?” doesn’t tell us much about who actually pays state taxes'],
  ['tpc', 'np', 'https://www.taxpolicycenter.org/taxvox/most-households-its-about-payroll-tax-not-income-tax', 'Tax Policy Center (Urban-Brookings): For most households, it’s about payroll tax'],
  ['cbpp', 'left', 'https://www.cbpp.org/research/federal-tax/policy-basics-federal-payroll-taxes', 'Center on Budget and Policy Priorities: Federal Payroll Taxes', 'The payroll rates it reports are Tax Policy Center estimates (nonpartisan).', 'tpc'],
  ['cnn', 'news', 'https://money.cnn.com/2016/09/06/pf/taxes/income-taxes-payroll-taxes/index.html', 'CNN Money: You might pay more in payroll tax than income tax (2016)'],
  ['bls', 'gov', 'https://www.bls.gov/news.release/cesan.htm', 'Bureau of Labor Statistics: Consumer Expenditures, 2025'],
  ['irs26', 'gov', 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill', 'IRS: Tax inflation adjustments for tax year 2026'],
  ['tf26', 'right', 'https://taxfoundation.org/data/all/federal/2026-tax-brackets/', 'Tax Foundation: 2026 Tax Brackets', 'The brackets themselves are set by the IRS.', 'irs26'],
  ['tfst', 'right', 'https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/', 'Tax Foundation: State Individual Income Tax Rates and Brackets, 2026', 'The rates and brackets are set in each state\u2019s law; your state revenue department has the official schedule.'],
  ['cboemtr', 'np', 'https://www.cbo.gov/publication/50923', 'Congressional Budget Office: Effective Marginal Tax Rates for Low- and Moderate-Income Workers in 2016'],
  ['usc', 'acad', 'https://spotlightonpoverty.org/spotlight-exclusives/benefits-cliffs-can-undermine-workers-efforts-to-get-ahead-researchers-say', 'Matthew Unrath (USC), reported by Spotlight on Poverty: Benefit cliffs and effective marginal tax rates (2026)', 'Uses administrative records; finds most households lose 20% to 30% of extra earnings and that rates near 100% are rare.'],
  ['kip', 'news', 'https://www.kiplinger.com/taxes/irs-updates-capital-gains-tax-thresholds', 'Kiplinger: Capital gains thresholds for 2026'],
  ['ssa', 'gov', 'https://www.ssa.gov/oact/cola/cbb.html', 'Social Security Administration: Contribution and benefit base'],
  ['irs751', 'gov', 'https://www.irs.gov/taxtopics/tc751', 'IRS Topic 751: Social Security and Medicare withholding rates'],
  ['tfestate', 'right', 'https://taxfoundation.org/tax-reform-guide/estate-gift-taxes/', 'Tax Foundation: Estate and gift taxes', 'Paired with CBPP’s explainer for the other side.', 'cbppestate'],
  ['cbppestate', 'left', 'https://www.cbpp.org/research/policy-basics-the-estate-tax', 'Center on Budget and Policy Priorities: The Federal Estate Tax', 'Paired with Tax Foundation’s explainer for the other side.', 'tfestate'],
  ['fred1', 'gov', 'https://fred.stlouisfed.org/series/WFRBST01134', 'Federal Reserve via FRED: Share of net worth held by the top 1%'],
  ['fred01', 'gov', 'https://fred.stlouisfed.org/series/WFRBSTP1300', 'Federal Reserve via FRED: Share of net worth held by the top 0.1%'],
  ['dfa', 'gov', 'https://www.federalreserve.gov/releases/z1/dataviz/dfa', 'Federal Reserve: Distributional Financial Accounts'],
  ['scf', 'gov', 'https://www.federalreserve.gov/publications/files/scf26.pdf', 'Federal Reserve: 2025 Survey of Consumer Finances (report)'],
  ['w247', 'news', 'https://247wallst.com/personal-finance/2026/11/14/the-top-1-now-hold-32-5-of-u-s-household-wealth-the-highest-share-in-fed-records-going-back-to-1989-the-bottom-half-holds-2-3/', '24/7 Wall St.: Wealth shares by group, Q2 2026', 'Reports the Fed’s Distributional Financial Accounts; the top-1% figure matches FRED.', 'dfa'],
  ['cap', 'left', 'https://www.americanprogress.org/article/wealth-inequality-has-grown-during-the-trump-administration/', 'Center for American Progress: Net worth cutoffs by group', 'Cross-check: the Fed’s 2025 survey puts the top-1% cutoff near $16.3 million, close to CAP’s $15 million projection.', 'scf25cut'],
  ['scf25cut', 'data', 'https://www.compoundladder.com/net-worth-percentile/top/1-percent', 'CompoundLadder: Top 1% net worth cutoff from the Fed’s 2025 survey'],
  ['walnut', 'data', 'https://walnutinvest.com/stats/top-1-percent-income-statistics', 'Walnut: Top 0.1%, 0.01% and 0.001% figures from IRS Table 4.1'],
  ['goldstein', 'data', 'https://goldsteinco.net/federal-income-tax-data-summary/', 'Goldstein & Co.: Federal income tax data summary, tax year 2023'],
  ['cea', 'admin', 'https://bidenwhitehouse.archives.gov/cea/written-materials/2021/09/23/what-is-the-average-federal-individual-income-tax-rate-on-the-wealthiest-americans/', 'OMB and CEA economists: Average federal income tax rate on the 400 wealthiest families (2021)', 'Tax Foundation counters that counting corporate taxes raises the rate to about 23% in one estimate.', 'tfcea'],
  ['tfcea', 'right', 'https://taxfoundation.org/white-house-average-tax-rates-wealthy/', 'Tax Foundation: White House report tells incomplete story on tax rates for the wealthy'],
  ['ssaSCF', 'gov', 'https://federalreserve.gov/newsevents/pressreleases/other20261009a.htm', 'Federal Reserve: 2025 Survey of Consumer Finances release']
];
const SRCN = {}; SRC.forEach((s, i) => { SRCN[s[0]] = i + 1; });
const srcList = $('#srcList');
srcList.innerHTML = SRC.map(([k, lean, url, title, cp, cpk]) => `<li id="src-${k}"><a href="${url}">${title}</a> <span class="lean lean-${lean}">${LEAN[lean]}</span>${cp ? `<span class="cp"><b>${lean === 'left' || lean === 'right' || lean === 'admin' ? 'Counterpoint' : 'Cross-check'}:</b> ${cp}${cpk ? ` <a class="ref-in" href="#src-${cpk}">[${SRCN[cpk]}]</a>` : ''}</span>` : ''}</li>`).join('');
function goSrc(k) {
  const d = $('#srcDetails'); d.open = true;
  const li = $('#src-' + k); if (!li) return;
  li.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
}
stepsEls.forEach(s => {
  const ks = (s.dataset.refs || '').split(',').filter(k => SRCN[k]); if (!ks.length) return;
  const p = $('.sc p', s); if (!p) return;
  const sup = el('sup', 'srcref');
  sup.innerHTML = ks.map(k => `<a href="#src-${k}" data-k="${k}" aria-label="Source ${SRCN[k]}">${SRCN[k]}</a>`).join('');
  p.appendChild(sup);
});
document.addEventListener('click', e => {
  const a = e.target.closest('.srcref a[data-k], a.ref-in'); if (!a) return;
  e.preventDefault(); goSrc(a.dataset.k || a.getAttribute('href').slice(5));
});
// first card of each part gets a chapter label
stepsEls.forEach((s, i) => {
  if (i && STEPS[i].part === STEPS[i - 1].part) return;
  const p = STEPS[i].part, k = el('p', 'kicker', `Part ${p + 1} of ${CHAP.length}: ${CHAP[p]}`);
  $('.sc', s).insertBefore(k, $('.sc', s).firstChild);
});
// controls that just repeat the scroll become indicators of where you are
$$('#vLayers .ctl button, #feelCtl button').forEach(b => { b.tabIndex = -1; b.setAttribute('aria-disabled', 'true'); });
$$('#vLayers .ctl, #feelCtl').forEach(c => c.classList.add('indicator'));
$('#defRange').tabIndex = -1; $('#defRange').setAttribute('aria-disabled', 'true'); $('#defRange').closest('div').classList.add('indicator');
