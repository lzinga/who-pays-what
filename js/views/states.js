'use strict';
/* ---------- states: state and local taxes by group (ITEP) and a rough state income tax (Tax Foundation 2026 brackets) ---------- */
// itep: total state and local taxes as a share of family income, Lowest 20% → Top 1% (ITEP, Who Pays? 7th ed., 2024 law)
// s / j: [threshold, rate] for single / joint filers; sd: standard deduction [single, joint]; ex: personal exemption [single, joint]
// exc: exemption is a credit; sdc: standard deduction is a credit (Utah). Empty brackets = no tax on wages.
const STATES = {
  AL:{n:'Alabama',itep:[11.9,11.5,10.5,9.3,8.4,6.7,5.4],s:[[0,2],[500,4],[3000,5]],j:[[0,2],[1000,4],[6000,5]],sd:[3000,8500],ex:[1500,3000]},
  AK:{n:'Alaska',itep:[8.7,5.9,5.4,5.4,4.3,3.2,2.8],s:[],j:[]},
  AZ:{n:'Arizona',itep:[11.8,10.1,9.8,9.1,7.8,6.3,5.0],s:[[0,2.5]],j:[[0,2.5]],sd:[8350,16700]},
  AR:{n:'Arkansas',itep:[13.1,11.1,11.7,10.1,9.4,8.1,5.8],s:[[0,2],[4600,3.9]],j:[[0,2],[4600,3.9]],sd:[2470,4940],ex:[29,58],exc:1},
  CA:{n:'California',itep:[11.7,10.3,10.4,11.0,10.8,10.4,12.0],s:[[0,1],[11079,2],[26264,4],[41452,6],[57542,8],[72724,9.3],[371479,10.3],[445771,11.3],[742953,12.3],[1000000,13.3]],j:[[0,1],[22158,2],[52528,4],[82904,6],[115084,8],[145448,9.3],[742958,10.3],[891542,11.3],[1000000,12.3],[1485906,13.3]],sd:[5540,11080],ex:[153,306],exc:1},
  CO:{n:'Colorado',itep:[8.3,9.0,9.9,9.3,8.5,7.6,7.0],s:[[0,4.4]],j:[[0,4.4]],sd:[16100,32200]},
  CT:{n:'Connecticut',itep:[12.4,10.4,11.7,12.2,10.8,9.3,7.9],s:[[0,2],[10000,4.5],[50000,5.5],[100000,6],[200000,6.5],[250000,6.9],[500000,6.99]],j:[[0,2],[20000,4.5],[100000,5.5],[200000,6],[400000,6.5],[500000,6.9],[1000000,6.99]],ex:[15000,24000]},
  DE:{n:'Delaware',itep:[8.2,7.6,7.9,8.1,7.7,7.7,6.8],s:[[2000,2.2],[5000,3.9],[10000,4.8],[20000,5.2],[25000,5.55],[60000,6.6]],j:[[2000,2.2],[5000,3.9],[10000,4.8],[20000,5.2],[25000,5.55],[60000,6.6]],sd:[3250,6500],ex:[110,220],exc:1},
  DC:{n:'District of Columbia',itep:[4.8,10.6,11.5,12.4,12.1,10.9,11.4],s:[[0,4],[10000,6],[40000,6.5],[60000,8.5],[250000,9.25],[500000,9.75],[1000000,10.75]],j:[[0,4],[10000,6],[40000,6.5],[60000,8.5],[250000,9.25],[500000,9.75],[1000000,10.75]],sd:[16100,32200]},
  FL:{n:'Florida',itep:[13.2,10.9,9.5,8.4,6.4,5.0,2.7],s:[],j:[]},
  GA:{n:'Georgia',itep:[10.3,10.1,9.6,9.8,9.3,8.0,6.9],s:[[0,5.19]],j:[[0,5.19]],sd:[12000,24000]},
  HI:{n:'Hawaii',itep:[14.1,13.7,14.2,13.4,11.8,10.2,10.1],s:[[0,1.4],[9600,3.2],[14400,5.5],[19200,6.4],[24000,6.8],[36000,7.2],[48000,7.6],[125000,7.9],[175000,8.25],[225000,9],[275000,10],[325000,11]],j:[[0,1.4],[19200,3.2],[28800,5.5],[38400,6.4],[48000,6.8],[72000,7.2],[96000,7.6],[250000,7.9],[350000,8.25],[450000,9],[550000,10],[650000,11]],sd:[4400,8800],ex:[1144,2288]},
  ID:{n:'Idaho',itep:[9.5,7.8,8.4,8.6,8.4,7.3,6.4],s:[[4811,5.3]],j:[[9622,5.3]],sd:[16100,32200]},
  IL:{n:'Illinois',itep:[14.8,12.6,12.8,11.6,10.8,9.1,7.3],s:[[0,4.95]],j:[[0,4.95]],ex:[2925,5850]},
  IN:{n:'Indiana',itep:[13.3,11.0,10.4,9.7,8.7,7.4,6.2],s:[[0,2.95]],j:[[0,2.95]],ex:[1000,2000]},
  IA:{n:'Iowa',itep:[11.6,11.4,10.5,10.7,10.6,8.9,7.2],s:[[0,3.8]],j:[[0,3.8]],sd:[16100,32200],ex:[40,80],exc:1},
  KS:{n:'Kansas',itep:[11.4,11.2,11.7,11.2,10.8,9.0,7.5],s:[[0,5.2],[23000,5.58]],j:[[0,5.2],[46000,5.58]],sd:[3605,8240],ex:[9160,18320]},
  KY:{n:'Kentucky',itep:[12.4,10.9,11.0,10.3,10.0,8.4,6.6],s:[[0,3.5]],j:[[0,3.5]],sd:[3360,3360]},
  LA:{n:'Louisiana',itep:[13.1,12.7,12.5,10.9,10.1,8.7,6.5],s:[[0,3]],j:[[0,3]],sd:[12875,25750]},
  ME:{n:'Maine',itep:[8.6,9.3,10.6,10.7,10.8,10.1,9.5],s:[[0,5.8],[27399,6.75],[64849,7.15]],j:[[0,5.8],[54849,6.75],[129749,7.15]],sd:[8350,16700],ex:[5300,10600]},
  MD:{n:'Maryland',itep:[9.6,9.7,11.2,12.0,10.8,9.6,9.0],s:[[0,2],[1000,3],[2000,4],[3000,4.75],[100000,5],[125000,5.25],[150000,5.5],[250000,5.75],[500000,6.25],[1000000,6.5]],j:[[0,2],[1000,3],[2000,4],[3000,4.75],[150000,5],[175000,5.25],[225000,5.5],[300000,5.75],[600000,6.25],[1200000,6.5]],sd:[3350,6700],ex:[3200,6400]},
  MA:{n:'Massachusetts',itep:[8.2,9.2,9.6,10.0,9.1,7.9,8.9],s:[[0,5],[1083150,9]],j:[[0,5],[1083150,9]],ex:[4400,8800]},
  MI:{n:'Michigan',itep:[7.1,9.0,9.7,9.7,8.6,7.4,5.7],s:[[0,4.25]],j:[[0,4.25]],ex:[5900,11800]},
  MN:{n:'Minnesota',itep:[6.2,8.0,10.0,10.9,9.9,9.9,10.5],s:[[0,5.35],[33310,6.8],[109430,7.85],[203150,9.85]],j:[[0,5.35],[48700,6.8],[193480,7.85],[337930,9.85]],sd:[15300,30600]},
  MS:{n:'Mississippi',itep:[12.4,10.8,11.0,10.1,9.6,8.2,6.9],s:[[10000,4]],j:[[10000,4]],sd:[2300,4600],ex:[6000,12000]},
  MO:{n:'Missouri',itep:[8.4,7.8,8.6,8.9,8.7,7.3,5.7],s:[[1348,2],[2696,2.5],[4044,3],[5392,3.5],[6740,4],[8088,4.5],[9436,4.7]],j:[[1348,2],[2696,2.5],[4044,3],[5392,3.5],[6740,4],[8088,4.5],[9436,4.7]],sd:[16100,32200]},
  MT:{n:'Montana',itep:[9.5,7.5,8.3,8.5,8.4,7.7,6.7],s:[[0,4.7],[47500,5.65]],j:[[0,4.7],[95000,5.65]],sd:[16100,32200]},
  NE:{n:'Nebraska',itep:[11.2,10.1,11.0,10.1,10.2,9.1,7.2],s:[[0,2.46],[4130,3.51],[24760,4.55]],j:[[0,2.46],[8250,3.51],[49530,4.55]],sd:[8850,17700],ex:[176,352],exc:1},
  NV:{n:'Nevada',itep:[11.9,9.5,8.6,7.8,6.7,5.0,2.8],s:[],j:[]},
  NH:{n:'New Hampshire',itep:[8.9,6.0,6.7,6.3,5.2,4.2,2.8],s:[],j:[]},
  NJ:{n:'New Jersey',itep:[8.8,9.4,10.8,12.0,11.1,9.4,10.5],s:[[0,1.4],[20000,1.75],[35000,3.5],[40000,5.53],[75000,6.37],[500000,8.97],[1000000,10.75]],j:[[0,1.4],[20000,1.75],[50000,2.45],[70000,3.5],[80000,5.53],[150000,6.37],[500000,8.97],[1000000,10.75]],ex:[1000,2000]},
  NM:{n:'New Mexico',itep:[7.1,9.0,11.0,11.6,10.7,9.6,8.1],s:[[0,1.5],[5500,3.2],[16500,4.3],[33500,4.7],[66500,4.9],[210000,5.9]],j:[[0,1.5],[8000,3.2],[25000,4.3],[50000,4.7],[100000,4.9],[315000,5.9]],sd:[16100,32200]},
  NY:{n:'New York',itep:[11.1,11.8,13.3,13.8,13.8,12.8,13.5],s:[[0,3.9],[8500,4.4],[11700,5.15],[13900,5.4],[80650,5.9],[215400,6.85],[1077550,9.65],[5000000,10.3],[25000000,10.9]],j:[[0,3.9],[17150,4.4],[23600,5.15],[27900,5.4],[161550,5.9],[323200,6.85],[2155350,9.65],[5000000,10.3],[25000000,10.9]],sd:[8000,16050]},
  NC:{n:'North Carolina',itep:[10.5,9.6,9.3,9.1,8.5,7.2,6.0],s:[[0,3.99]],j:[[0,3.99]],sd:[12750,25500]},
  ND:{n:'North Dakota',itep:[9.8,8.2,8.5,6.7,6.7,5.7,4.9],s:[[48475,1.95],[244825,2.5]],j:[[80975,1.95],[298075,2.5]],sd:[16100,32200]},
  OH:{n:'Ohio',itep:[12.7,10.5,10.4,10.0,9.3,8.0,6.3],s:[[26050,2.75]],j:[[26050,2.75]],ex:[2400,4800]},
  OK:{n:'Oklahoma',itep:[12.2,10.3,10.5,9.8,8.9,7.9,6.3],s:[[3750,2.5],[4900,3.5],[7200,4.5]],j:[[7500,2.5],[9800,3.5],[14400,4.5]],sd:[6350,12700],ex:[1000,2000]},
  OR:{n:'Oregon',itep:[12.0,10.1,9.7,10.9,11.0,10.0,10.4],s:[[0,4.75],[4550,6.75],[11400,8.75],[125000,9.9]],j:[[0,4.75],[9100,6.75],[22800,8.75],[250000,9.9]],sd:[2910,5820],ex:[256,512],exc:1},
  PA:{n:'Pennsylvania',itep:[15.1,12.8,11.4,10.2,9.4,8.2,6.0],s:[[0,3.07]],j:[[0,3.07]]},
  RI:{n:'Rhode Island',itep:[13.3,9.8,9.6,10.4,9.4,9.1,8.6],s:[[0,3.75],[82050,4.75],[186450,5.99]],j:[[0,3.75],[82050,4.75],[186450,5.99]],sd:[11200,22400],ex:[5250,10500]},
  SC:{n:'South Carolina',itep:[10.1,8.2,8.8,9.5,9.4,8.1,6.5],s:[[3640,3],[18230,6]],j:[[3640,3],[18230,6]],sd:[8350,16700]},
  SD:{n:'South Dakota',itep:[11.4,8.8,8.6,7.0,6.7,4.2,2.6],s:[],j:[]},
  TN:{n:'Tennessee',itep:[12.8,10.9,10.2,8.6,7.1,5.3,3.8],s:[],j:[]},
  TX:{n:'Texas',itep:[12.8,11.2,9.9,8.8,7.2,6.2,4.6],s:[],j:[]},
  UT:{n:'Utah',itep:[9.8,10.0,10.4,10.3,9.5,7.6,6.4],s:[[0,4.5]],j:[[0,4.5]],sd:[966,1932],sdc:1},
  VT:{n:'Vermont',itep:[6.3,8.2,9.6,10.5,10.6,10.3,10.1],s:[[0,3.35],[49400,6.6],[119700,7.6],[249700,8.75]],j:[[0,3.35],[82500,6.6],[199450,7.6],[304000,8.75]],sd:[7650,15300],ex:[5300,10600]},
  VA:{n:'Virginia',itep:[8.7,9.7,10.3,10.3,9.6,8.5,7.2],s:[[0,2],[3000,3],[5000,5],[17000,5.75]],j:[[0,2],[3000,3],[5000,5],[17000,5.75]],sd:[8750,17500],ex:[930,1860]},
  WA:{n:'Washington',itep:[13.8,10.9,10.9,9.4,8.0,5.4,4.1],s:[],j:[],note:'taxes only large capital gains, not wages'},
  WV:{n:'West Virginia',itep:[11.6,10.9,10.0,9.6,9.3,8.6,7.2],s:[[0,2.22],[10000,2.96],[25000,3.33],[40000,4.44],[60000,4.82]],j:[[0,2.22],[10000,2.96],[25000,3.33],[40000,4.44],[60000,4.82]],ex:[2000,4000]},
  WI:{n:'Wisconsin',itep:[10.8,10.1,9.9,9.8,8.9,7.4,6.6],s:[[0,3.5],[15110,4.4],[51950,5.3],[332720,7.65]],j:[[0,3.5],[20150,4.4],[69260,5.3],[443630,7.65]],sd:[13960,25840],ex:[700,1400]},
  WY:{n:'Wyoming',itep:[11.1,8.9,7.4,6.9,6.6,5.0,3.4],s:[],j:[]}
};
const US_SL = [11.3, 10.4, 10.5, 10.3, 9.5, 8.3, 7.2];       // average across all states, Lowest 20% → Top 1%
const SL_GROUPS = ['Lowest 20%', 'Second 20%', 'Middle 20%', 'Fourth 20%', 'Next 15%', 'Next 4%', 'Top 1%'];
const ST_CODES = Object.keys(STATES).sort((a, b) => STATES[a].n.localeCompare(STATES[b].n));
const NO_WAGE_TAX = ST_CODES.filter(k => !STATES[k].s.length).length;

function stateTax(code, inc, filing) {
  const S = STATES[code], f = filing === 'joint' ? 1 : 0, br = f ? S.j : S.s;
  if (!br.length) return { tax: 0, top: 0 };
  const sd = S.sd ? S.sd[f] : 0, ex = S.ex ? S.ex[f] : 0;
  const taxable = Math.max(0, inc - (S.sdc ? 0 : sd) - (S.exc ? 0 : ex));
  let tax = 0, top = 0;
  br.forEach(([lo, rate], i) => {
    const hi = i + 1 < br.length ? br[i + 1][0] : Infinity;
    if (taxable > lo) { tax += (Math.min(taxable, hi) - lo) * rate / 100; top = rate; }
  });
  tax = Math.max(0, tax - (S.exc ? ex : 0) - (S.sdc ? sd : 0));
  return { tax, top };
}
const slGroup = inc => 6 - locateItep(inc);                   // ITEP national bands → index into STATES[*].itep

const vSt = $('#vSt'), stSel = $('#stSel'), stBody = $('#stBody');
stSel.innerHTML = '<option value="">Pick your state</option>' + ST_CODES.map(k => `<option value="${k}">${STATES[k].n}</option>`).join('');
function syncStatePick() {
  const S = state.st && STATES[state.st];
  stSel.value = state.st || '';
  $('#spVal').innerHTML = S ? `<b>${state.st}</b><i>${S.n}</i>` : '<b>State</b><i>Your state</i>';
  $('#statePick').classList.toggle('set', !!S);
}
function pickState(k) { state.st = k || null; syncStatePick(); $('#statePick').classList.remove('attn'); renderStates(); refreshReadout(); }
stSel.addEventListener('change', () => pickState(stSel.value));

function colChart(items, sel, fmt) {
  const max = Math.max(...items.map(d => d.v), .001);
  return `<div class="cols" role="img" aria-label="Every state, lowest to highest">${items.map((d, i) => {
    const me = d.k === sel, edge = i === 0 || i === items.length - 1;
    return `<button type="button" class="col${me ? ' me' : ''}" data-st="${d.k}" style="--h:${(d.v / max * 100).toFixed(1)}%;--d:${i * 12}ms" aria-label="${STATES[d.k].n}: ${fmt(d.v)}"><i></i>${me || edge ? `<span>${d.k} ${fmt(d.v)}</span>` : ''}</button>`;
  }).join('')}</div>`;
}
function renderStates() {
  const C = STEPS[state.step]; if (C.v !== 'vSt') return;
  const m = C.mode, inc = eff(), g = slGroup(inc), code = state.st, S = code && STATES[code];
  syncStatePick();
  vSt.dataset.mode = m;
  const big = $('#stBig'), sub = $('#stSub'), who = state.income ? 'your' : `the example ${full(inc)}`;
  if (m === 'mine') {
    big.textContent = pct(S ? S.itep[g] : US_SL[g]);
    sub.innerHTML = S ? `state and local taxes for the <b>${SL_GROUPS[g]}</b> in ${S.n} (${who} group). U.S. average: ${pct(US_SL[g])}.`
                      : `state and local taxes for the <b>${SL_GROUPS[g]}</b>, average of all states (${who} group). Pick your state to compare.`;
    const max = 16;
    stBody.innerHTML = '<div class="rows st-rows" style="--n:7">' + SL_GROUPS.map((n, i) => i).reverse().map(i => `
      <div class="row${i === g ? ' is-you' : ''}"><div class="lab"><b>${SL_GROUPS[i]}</b></div>
        <div class="track">${S ? `<div class="bar sl" style="width:${S.itep[i] / max * 100}%"><span class="val">${pct(S.itep[i])}</span></div>` : ''}
        <div class="bar us${S ? '' : ' solo'}" style="width:${US_SL[i] / max * 100}%"><span class="val">${pct(US_SL[i])}</span></div></div><div class="end"></div></div>`).join('') + '</div>';
  } else if (m === 'rank') {
    const items = ST_CODES.map(k => ({ k, v: STATES[k].itep[g] })).sort((a, b) => a.v - b.v);
    const rank = S ? items.findIndex(d => d.k === code) + 1 : 0;
    big.textContent = S ? `${rank} of 51` : pct(items[items.length - 1].v - items[0].v, 1) + ' gap';
    sub.innerHTML = S ? `${S.n} ranks ${rank} of 51 (lowest = 1) for the <b>${SL_GROUPS[g]}</b>: ${pct(S.itep[g])} of income in state and local taxes.`
                      : `between the lowest state (${STATES[items[0].k].n}, ${pct(items[0].v)}) and the highest (${STATES[items[items.length - 1].k].n}, ${pct(items[items.length - 1].v)}) for the <b>${SL_GROUPS[g]}</b>.`;
    stBody.innerHTML = colChart(items, code, v => pct(v));
  } else {
    const f = state.filing, items = ST_CODES.map(k => ({ k, v: stateTax(k, inc, f).tax })).sort((a, b) => a.v - b.v);
    const t = S ? stateTax(code, inc, f) : null;
    big.textContent = S ? approx(t.tax) : `$0 – ${approx(items[items.length - 1].v)}`;
    sub.innerHTML = S
      ? (S.s.length ? `rough ${S.n} income tax on ${full(inc)} of wages (${FILING[f]}): ${pct(t.tax / inc * 100)} of income, top bracket ${pct(t.top, 2).replace(/\.?0+%$/, '%')}.`
                    : `${S.n} has no income tax on wages${S.note ? ' (it ' + S.note + ')' : ''}. It leans on other taxes instead.`)
      : `rough state income tax on ${full(inc)} of wages (${FILING[f]}), from ${NO_WAGE_TAX} states with none to ${STATES[items[items.length - 1].k].n}. Pick your state.`;
    stBody.innerHTML = colChart(items, code, v => v ? '$' + (v >= 1e4 ? Math.round(v / 1000) + 'K' : (v / 1000).toFixed(1) + 'K') : '$0');
  }
  requestAnimationFrame(() => vSt.classList.add('in'));
}
function zeroSt() { vSt.classList.remove('in'); }
stBody.addEventListener('click', e => {
  const b = e.target.closest('.col'); if (!b) return;
  pickState(b.dataset.st);
});
