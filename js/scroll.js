'use strict';
/* ---------- step engine ---------- */
const ZERO = { vBars: zeroBars, vScale: zeroScale, vLayers: zeroLayers, vDef: zeroDef, vBrk: zeroBrk, vPay: zeroPay, vFeel: zeroFeel, vGain: zeroGain, vWealth: zeroWealth, vGap: zeroGap, vTopW: zeroTop, vTopR: zeroTop, vTopC: zeroTop, vNw: zeroNw, vSt: zeroSt, vHalf: zeroHalf, vYard: zeroYard };
const stepsEls = $$('.step');
const ticks = $('#ticks');
const tickEls = stepsEls.map((s, i) => {
  const t = el('button', 'tick' + (i && STEPS[i].part !== STEPS[i-1].part ? ' gap' : ''), '<i><b></b></i>'); t.type = 'button';
  t.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + $('h2', s).textContent);
  t.addEventListener('click', () => {
    const r = (mobileMQ.matches ? $('.sc', s) : s).getBoundingClientRect();
    const anchor = mobileMQ.matches ? r.top : r.top + r.height / 2;
    window.scrollTo({ top: window.scrollY + anchor - trig() + 2, behavior: reduce ? 'auto' : 'smooth' });
  });
  ticks.appendChild(t); return t;
});
// run a view's zero state with transitions off, so it animates in from nothing when it appears
function replay(id) {
  const z = ZERO[id]; if (!z) return;
  const v = $('#' + id);
  v.classList.add('reset'); z(); void v.offsetWidth; v.classList.remove('reset');
}
const stage = $('#stage');
function applyStep(n) {
  const prev = state.step, C = STEPS[n], P = STEPS[prev], nv = C.v, enter = P.v !== nv || state.first;
  const wide = !mobileMQ.matches;
  state.first = false; state.step = n;
  clearTimers(); incBox.classList.remove('attn');
  if (enter) replay(nv);
  const fwd = n >= prev; stage.dataset.dir = fwd ? 'fwd' : 'back';
  if (enter && !reduce) { const ve = $('#' + nv); ve.style.transition = 'none'; ve.style.transform = `translateY(${fwd ? 48 : -48}px) scale(.96)`; ve.style.filter = 'blur(8px)'; void ve.offsetWidth; ve.style.transition = ve.style.transform = ve.style.filter = ''; }
  $$('.v').forEach(v => v.classList.toggle('on', v.id === nv || (C.k === 'you' && wide && v.id === 'vDots')));
  stepsEls.forEach((s, i) => s.classList.toggle('on', i === n));
  setPart(C.part);
  tickEls.forEach((t, i) => t.classList.toggle('on', i === n));
  stage.dataset.step = n; stage.dataset.view = nv; stage.dataset.personal = C.personal ? '1' : '0'; stage.dataset.card = C.card || ''; stage.dataset.part = C.part;
  if (C.v === 'vSt' && !state.st) { const sp = $('#statePick'); sp.classList.remove('attn'); void sp.offsetWidth; sp.classList.add('attn'); }
  const st = $('#stageTitle');
  if (st.textContent !== C.t) { st.classList.remove('swap'); void st.offsetWidth; st.textContent = C.t; st.classList.add('swap'); }
  $('#stageBody').setAttribute('aria-label', C.t);

  if (nv === 'vBars') setBarsMode(C.mode);
  if (C.k === 'dots') { dotsGrid.classList.remove('in'); void dotsGrid.offsetWidth; later(() => dotsGrid.classList.add('in'), 60); pourDots(); }
  else if (C.k === 'you' && wide) { dotsGrid.classList.add('in'); pourDots(); }
  else if (P.k === 'dots' || P.k === 'you') dotsGrid.classList.remove('in');
  if (nv === 'vScale' && enter) enterScale();
  if (nv === 'vLayers') setLayers(C.layers);
  if (nv === 'vDef') setDef(C.def);
  if (nv === 'vBrk') updBrk();
  if (nv === 'vPay') { updPay(); later(drawPay, 120); }
  if (nv === 'vFeel') setFeel(C.lens);
  if (nv === 'vGain') updGain();
  if (nv === 'vWealth') setWealth(C.mode);
  if (nv === 'vYou') renderYou(true);
  if (nv === 'vSt') renderStates();
  if (nv === 'vHalf') setHalf(C.mode);
  if (nv === 'vYard') setYard(C.yard);
  if (nv === 'vNw') updNw();
  if (nv === 'vGap') setGap(C.zoom);
  if (nv === 'vTopW') setTopW();
  if (nv === 'vTopR') setTopR();
  if (nv === 'vTopC') setTopC();
  if (C.nudge) later(nudge, 900);
  setLegend(n);
  applyHl();
  requestAnimationFrame(fitPotLabels);
}
$$('.ctl button[data-m]').forEach(b => b.addEventListener('click', () => { setLayers(b.dataset.m); setLegend(state.step); }));

function trig() {
  if (!mobileMQ.matches) return innerHeight * 0.6;
  const b = $('#stage').getBoundingClientRect().bottom;
  return b + (innerHeight - b) * 0.45;
}
let ticking = false;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const t = trig(), m = mobileMQ.matches;
    const A = stepsEls.map(s => { const r = (m ? $('.sc', s) : s).getBoundingClientRect(); return m ? r.top : r.top + r.height / 2; });
    if (m) { const pb = $('#stage').getBoundingClientRect().bottom; stepsEls.forEach(s => { const r = $('.sc', s).getBoundingClientRect(); const o = clamp((r.bottom - pb - 50) / 130, 0, 1); s.style.setProperty('--o', o.toFixed(3)); }); }
    else stepsEls.forEach(s => s.style.removeProperty('--o'));
    let cur = 0; A.forEach((a, i) => { if (a <= t) cur = i; });
    state.scaleP = clamp((t - A[IX.zin]) / (A[IX.zout] - A[IX.zin]), 0, 1);
    chap.classList.toggle('gone', $('#story').getBoundingClientRect().bottom < innerHeight * .6 || $('#story').getBoundingClientRect().top > innerHeight * .5);
    if (cur !== state.step) applyStep(cur);
    if (cur === IX.zin || cur === IX.zout) applyScale(scaleAt(state.scaleP));
    tickEls.forEach((tk, i) => {
      const p = i + 1 < A.length ? clamp((t - A[i]) / (A[i+1] - A[i]), 0, 1) : clamp((t - A[i]) / (innerHeight * .45), 0, 1);
      tk.style.setProperty('--p', p.toFixed(3));
    });
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { buildPay(); onScroll(); fitPotLabels(); });
