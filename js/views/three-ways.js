'use strict';
/* ---------- build: definition view (step 7) ---------- */
const AXD = 47;
const mult = $('#mult'), defInc = $('#defInc'), defTax = $('#defTax'), defRange = $('#defRange'), defLabels = $('#defLabels');
DEF.forEach((d, i) => {
  const b = el('button', '', d.short); b.type = 'button'; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
  b.addEventListener('click', () => { setDef(i); });
  defLabels.appendChild(b);
});
mult._cur = DEF[0].tx / DEF[0].inc;
function setDef(i) {
  state.def = i; const d = DEF[i];
  defRange.value = i;
  $$('button', defLabels).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  defInc.style.width = (d.inc / AXD * 100) + '%'; $('.val', defInc).textContent = pct(d.inc, d.inc % 1 ? 1 : 0);
  defTax.style.width = (d.tx / AXD * 100) + '%'; $('.val', defTax).textContent = pct(d.tx, d.tx % 1 ? 1 : 0);
  setNum(mult, d.tx / d.inc, v => v.toFixed(1) + '×', 700);
  if (STEPS[state.step].v === 'vDef') setReadout(d.src);
}
defRange.addEventListener('input', () => { setDef(+defRange.value); });
function zeroDef() { defInc.style.width = '0%'; defTax.style.width = '0%'; mult._cur = 1; mult.textContent = '1.0×'; }
