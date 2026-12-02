'use strict';
/* ---------- build: dots view (step 3) ---------- */
const dotsGrid = $('#dotsGrid'), potInc = $('#potInc'), potTax = $('#potTax');
const dots = [];
bands.forEach(b => {
  for (let k = 0; k < b.pop; k++) {
    const d = el('div', 'dot', '<i></i>'); d.dataset.g = b.i; d.style.setProperty('--c', `var(--g${b.i})`);
    d.style.transitionDelay = (reduce ? 0 : dots.length * 7) + 'ms';
    dotsGrid.appendChild(d); dots.push(d);
  }
});
// lines in the gaps between groups, so each slice reads as one block
const dotLines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
dotLines.setAttribute('class', 'dot-lines'); dotLines.setAttribute('aria-hidden', 'true');
const dotLinePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
dotLines.appendChild(dotLinePath); dotsGrid.appendChild(dotLines);
function drawDotLines() {
  const W = dotsGrid.clientWidth, H = dotsGrid.clientHeight; if (!W || !H) return;
  const g = parseFloat(getComputedStyle(dotsGrid).columnGap) || 0;
  const cw = (W - 9 * g) / 10, ch = (H - 9 * g) / 10, h = g / 2;
  const grp = dots.map(d => +d.dataset.g);
  let path = '';
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
    const k = r * 10 + c;
    if (c < 9 && grp[k] !== grp[k + 1]) {
      const x = (c + 1) * (cw + g) - h, y1 = r ? r * (ch + g) - h : 0, y2 = r < 9 ? (r + 1) * (ch + g) - h : H;
      path += `M${x.toFixed(1)} ${y1.toFixed(1)}V${y2.toFixed(1)}`;
    }
    if (r < 9 && grp[k] !== grp[k + 10]) {
      const y = (r + 1) * (ch + g) - h, x1 = c ? c * (cw + g) - h : 0, x2 = c < 9 ? (c + 1) * (cw + g) - h : W;
      path += `M${x1.toFixed(1)} ${y.toFixed(1)}H${x2.toFixed(1)}`;
    }
  }
  dotLines.setAttribute('width', W); dotLines.setAttribute('height', H);
  dotLinePath.setAttribute('d', path);
}
if (window.ResizeObserver) new ResizeObserver(drawDotLines).observe(dotsGrid);
[[potInc, 'inc'], [potTax, 'tx']].forEach(([host, key]) => bands.forEach(b => {
  const s = el('div', 'seg-g'); s.dataset.g = b.i; s.style.setProperty('--s', b[key]);
  s.style.background = `var(--g${b.i})`; s.style.setProperty('--c', `var(--gt${b.i})`);
  s.dataset.label = pct(b[key], b[key] >= 10 ? 0 : 1);
  host.appendChild(s);
}));
function fitPotLabels() {
  $$('.pot-bar').forEach(h => {
    const H = h.clientHeight; if (!H) return;
    const segs = $$('.seg-g', h), gaps = (segs.length - 1) * 2;
    const sum = segs.reduce((a, s) => a + +s.style.getPropertyValue('--s'), 0);
    segs.forEach(s => { const v = +s.style.getPropertyValue('--s'); s.textContent = (H - gaps) * v / sum >= 17 ? s.dataset.label : ''; });
  });
}
function coinRain(bar, n) {
  if (reduce || calmOn()) return;
  const pot = bar.parentElement, h = bar.offsetHeight * .85;
  for (let k = 0; k < n; k++) {
    const c = el('span', 'fall'); c.style.left = (22 + Math.random() * 56) + '%';
    c.style.setProperty('--h', h + 'px'); c.style.animationDelay = (k * 110) + 'ms';
    pot.appendChild(c); setTimeout(() => c.remove(), 1300 + k * 110);
  }
}
function pourDots(pots) {
  [potInc, potTax].forEach(p => p.classList.remove('fill'));
  later(() => { [potInc, potTax].forEach(p => { p.classList.add('fill'); coinRain(p, 7); }); }, 120);
  later(fitPotLabels, 60);
}
