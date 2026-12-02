'use strict';
/* ---------- out of every dollar: cents of $1 taken by state/local and federal taxes, by income group (ITEP 2024) ---------- */
const bills = $('#bills');
bills.innerHTML = ITEP.map((g, i) => `<div class="bill-row" data-ig="${i}"><span class="bill-l">${g.n}</span>
  <span class="bill"><i class="b-sl"></i><i class="b-fed"></i></span><b class="bill-v"></b></div>`).join('');
function setHalf(m) {
  const all = m === 'all', you = state.you ? state.you.itep : -1;
  $$('.bill-row', bills).forEach((r, i) => {
    const g = ITEP[i], sl = Math.round(g.sl), fed = all ? Math.round(g.tot) - sl : 0, d = reduce ? 0 : (ITEP.length - 1 - i) * 70;
    $('.b-sl', r).style.cssText = `width:${sl}%;transition-delay:${d}ms`;
    $('.b-fed', r).style.cssText = `left:${sl}%;width:${fed}%;transition-delay:${d + 150}ms`;
    $('.bill-v', r).textContent = (sl + fed) + '¢';
    r.classList.toggle('is-you', i === you);
  });
  const lo = ITEP[ITEP.length - 1], hi = ITEP[0];
  const a = all ? Math.round(lo.tot) : Math.round(lo.sl), b = all ? Math.round(hi.tot) : Math.round(hi.sl);
  $('#halfBig').innerHTML = `${a}¢ <span>vs</span> ${b}¢`;
  $('#halfSub').textContent = all ? 'lowest fifth vs top 1%, every tax, out of each dollar earned' : 'lowest fifth vs top 1%, state and local taxes, out of each dollar earned';
}
function zeroHalf() { $$('#bills .bill i').forEach(x => { x.style.width = '0%'; x.style.transitionDelay = '0ms'; }); }
