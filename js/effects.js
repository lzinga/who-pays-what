'use strict';
/* ---------- background, parts and hero ---------- */
const PART_IC = ['coin', 'receipt', 'bill', 'cart', 'house', 'person'];
const PART_C = ['--tax', '--sl', '--inc', '--sl', '--wl', '--inc'];
stepsEls.forEach((s, i) => s.style.setProperty('--pc', `var(${PART_C[STEPS[i].part]})`));
const pts = $('#pts');
for (let k = 0; k < 16; k++) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  p.setAttribute('class', 'pt'); p.setAttribute('viewBox', '0 0 24 24');
  const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-coin'); p.appendChild(u);
  const sz = 18 + Math.round(Math.random() * 26);
  p.style.cssText = `left:${(k * 6.3 + Math.random() * 4) % 100}%;width:${sz}px;height:${sz}px;animation-duration:${22 + Math.random() * 18}s;animation-delay:-${Math.random() * 40}s;--r:${Math.random() < .5 ? -1 : 1}`;
  pts.appendChild(p);
}
let curPart = null;
const CHAP = ['The famous stat', 'Count every tax', 'How the rules work', 'Who feels it more', 'Wealth', 'Where you land'];
const chap = $('#chap');
function setPart(p) {
  if (p === curPart) return; curPart = p; document.body.dataset.part = p;
  chap.classList.add('out');
  setTimeout(() => { chap.textContent = CHAP[p] || ''; chap.classList.remove('out'); }, 380);
  pts.classList.add('swap');
  setTimeout(() => { $$('use', pts).forEach(u => u.setAttribute('href', '#i-' + PART_IC[p])); pts.classList.remove('swap'); }, 450);
}
if (!reduce && matchMedia('(pointer:fine)').matches) {
  const bg = $('#bg'); let raf = 0;
  addEventListener('pointermove', e => {
    if (raf) return; raf = requestAnimationFrame(() => { raf = 0;
      bg.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); bg.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); });
  }, { passive: true });
}
// hero: 20 coins of federal income tax, colored by who paid them (largest remainder)
(function heroCoins() {
  // 100 coins, split by share of federal income tax (largest remainder)
  const raw = bands.map(b => b.tx), cnt = raw.map(Math.floor);
  const left = 100 - cnt.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - cnt[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => cnt[i]++);
  const key = $('#heroKey');
  key.innerHTML = `<b>100 coins = all federal income tax, 2023.</b> The top 1% paid ${cnt[0]} of them; the bottom half paid ${cnt[5]}. <button type="button" class="linkish" id="repour">Pour again</button>` +
    '<span class="jk">' + bands.map((b, i) => `<span><i style="background:var(--g${i})"></i>${b.name}: ${cnt[i]}</span>`).join('') + '</span>';

  const hero = $('.hero'), cv = $('#heroCv'), ctx = cv.getContext('2d'), zone = $('#dropZone');
  const cs = getComputedStyle(document.documentElement);
  const COL = bands.map((_, i) => cs.getPropertyValue('--g' + i).trim());
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  let W = 0, H = 0, dpr = 1, R = 12, r = 7.5, L = { x0: 0, x1: 0, y: 0 }, Z = { x0: 0, x1: 0, y: 0 }, F = { x0: 0, x1: 0 };
  function measure() {
    const h = hero.getBoundingClientRect(), k = key.getBoundingClientRect(), z = zone.getBoundingClientRect();
    const oldL = L;
    L = { x0: k.left - h.left, x1: k.right - h.left, y: k.top - h.top };
    Z = { x0: z.left - h.left, x1: z.right - h.left, y: z.top - h.top };
    const st = $('#stage'), sr = st.getBoundingClientRect();
    F = { x0: sr.left - h.left + (mobileMQ.matches ? 0 : Math.max(0, parseFloat(getComputedStyle(st).paddingLeft) - 28)), x1: sr.right - h.left };
    return { dx: L.x0 - oldL.x0, dy: L.y - oldL.y };
  }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = mobileMQ.matches ? 10.5 : 13; r = R * .55;
  }
  size(); measure();

  // ---- physics: fixed 120 Hz steps, Verlet integration, spatial grid, contact friction, sleeping ----
  const coins = []; let queue = [];
  const DT = 1000 / 120, G = 0.19, AIR = .998, MU = .5, REST = .12, GRIP = .55;
  const TILT = Math.acos(.3);                         // resting tilt: a coin lying nearly flat
  function fill() { queue = []; for (let g = bands.length - 1; g >= 0; g--) for (let j = 0; j < cnt[g]; j++) queue.push(g); }
  function spawn(g) {
    const mid = (L.x0 + L.x1) / 2, span = (L.x1 - L.x0) * .6;
    const x = mid + (Math.random() + Math.random() - 1) * span, y = Z.y - 30 - Math.random() * 70;
    coins.push({ g, x, y, px: x + (Math.random() - .5) * 1.2, py: y - 1.5 - Math.random() * 1.5,
      phi: Math.random() * 6.28, wphi: (Math.random() - .5) * .28, rot: (Math.random() - .5) * .8, wrot: (Math.random() - .5) * .05,
      rt: (Math.random() - .5) * .45, sleep: false, still: 0, landed: false, ox: x, oy: y });
  }
  const grid = new Map();
  function buildGrid() {
    grid.clear(); const cs = 2 * r;
    coins.forEach((c, i) => { const k = (Math.floor(c.x / cs) * 4096) + Math.floor(c.y / cs + 2048); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); });
  }
  function contact(a, b, friction) {
    const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, m = 2 * r;
    if (d2 >= m * m || d2 < 1e-6) return;
    const d = Math.sqrt(d2), o = m - d, nx = dx / d, ny = dy / d;
    const wa = a.sleep ? 0 : b.sleep ? 1 : .5, wb = 1 - wa;
    a.x -= nx * o * wa; a.y -= ny * o * wa; b.x += nx * o * wb; b.y += ny * o * wb;
    a.landed = a.landed || ny > .3; b.landed = b.landed || ny < -.3;
    if (!friction) return;
    const rvx = (b.x - b.px) - (a.x - a.px), rvy = (b.y - b.py) - (a.y - a.py);
    const tx = -ny, ty = nx, vt = rvx * tx + rvy * ty, vn = rvx * nx + rvy * ny;
    if (vn < -1.2) { if (a.sleep) { a.sleep = false; a.still = 0; } if (b.sleep) { b.sleep = false; b.still = 0; } }
    const j = vt * MU;
    a.px -= tx * j * wa; a.py -= ty * j * wa; b.px += tx * j * wb; b.py += ty * j * wb;
  }
  function surface(c, y, x0, x1) {
    if (c.y > y - r && c.y < y + r * .6 && c.x > x0 && c.x < x1 && c.py <= y - r + 3) {
      const vx = c.x - c.px, vy = c.y - c.py;
      c.y = y - r; c.py = c.y + vy * REST; c.px = c.x - vx * (1 - GRIP); c.landed = true;
    }
  }
  function step() {
    for (const c of coins) {
      c.ox = c.x; c.oy = c.y;
      if (c.sleep) continue;
      const vx = (c.x - c.px) * AIR, vy = (c.y - c.py) * AIR;
      c.px = c.x; c.py = c.y; c.x += vx; c.y += vy + G;
    }
    // a knock makes the ledge sway; only coins touching it are dragged, the rest follow through contact friction
    if (shake.amp > .01) {
      const f = shake.amp * Math.sin(shake.t * .3) * Math.exp(-shake.t / 40) * shake.dir;
      for (const c of coins) if (!c.sleep && Math.abs(c.y - (L.y - r)) < 2.5 && c.x > L.x0 && c.x < L.x1) c.x += f * .16;
      if (++shake.t > 180) shake.amp = 0;
    }
    buildGrid();
    const cs = 2 * r;
    for (let it = 0; it < 4; it++) {
      const fr = it === 3;
      coins.forEach((a, i) => {
        const gx = Math.floor(a.x / cs), gy = Math.floor(a.y / cs + 2048);
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
          const cell = grid.get((gx + ox) * 4096 + gy + oy); if (!cell) continue;
          for (const j of cell) if (j > i) { const b = coins[j]; if (!(a.sleep && b.sleep)) contact(a, b, fr); }
        }
      });
      for (const c of coins) {
        if (c.sleep) continue;
        surface(c, L.y, L.x0 - r * .4, L.x1 + r * .4);   // the caption ledge
        surface(c, H, F.x0, F.x1);                        // the top edge of the chart panel
        if (c.x < r) { c.x = r; c.px = c.x + (c.x - c.px) * -.4; }
        if (c.x > W - r) { c.x = W - r; c.px = c.x + (c.x - c.px) * -.4; }
      }
    }
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      if (c.y - R > H) { coins.splice(i, 1); continue; }
      if (c.sleep) continue;
      const vx = c.x - c.px, sp = Math.abs(vx) + Math.abs(c.y - c.py);
      if (c.landed) {
        // settle the spin: lie nearly flat, roll a little with sideways motion
        const m = ((c.phi % Math.PI) + Math.PI) % Math.PI, tgt = m < Math.PI / 2 ? TILT : Math.PI - TILT;
        c.wphi *= .9; c.phi += (tgt - m) * .05; c.wrot = c.wrot * .9 + vx * .01; c.rot += (c.rt - c.rot) * .03;
      }
      c.phi += c.wphi; c.rot += c.wrot;
      c.still = c.landed && sp < .05 ? c.still + 1 : 0;
      if (c.still > 36) { c.sleep = true; c.px = c.x; c.py = c.y; c.wphi = c.wrot = 0; }
      c.landed = false;
    }
  }
  function drawCoin(c, al) {
    const x = c.ox + (c.x - c.ox) * al, y = c.oy + (c.y - c.oy) * al;
    const t = .22 + .78 * Math.abs(Math.cos(c.phi)), ry = R * t, th = 2 + (1 - t) * R * .5;
    const col = COL[c.g];
    ctx.save(); ctx.translate(x, y); ctx.rotate(c.rot);
    ctx.fillStyle = shade(col, .6);
    ctx.beginPath(); ctx.ellipse(0, th / 2, R, ry, 0, 0, 6.2832); ctx.fill();
    ctx.fillRect(-R, -th / 2, 2 * R, th);
    ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 1;
    for (let k = -4; k <= 4; k++) { const xx = k / 4.6 * R, yy = ry * Math.sqrt(Math.max(0, 1 - (xx / R) ** 2)); ctx.beginPath(); ctx.moveTo(xx, yy - th / 2); ctx.lineTo(xx, yy + th / 2); ctx.stroke(); }
    const gr = ctx.createLinearGradient(-R, -ry - th / 2, R * .6, ry);
    gr.addColorStop(0, shade(col, 1.45)); gr.addColorStop(.5, col); gr.addColorStop(1, shade(col, .78));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, -th / 2, R, ry, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, -th / 2, R * .7, ry * .7, 0, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }
  function draw(al) {
    ctx.clearRect(0, 0, W, H);
    coins.slice().sort((a, b) => b.y - a.y).forEach(c => drawCoin(c, al));
  }
  let raf = 0, t0 = 0, next = 0, last = 0, acc = 0, visible = true, started = false, settled = false, tDone = 0;
  const shake = { t: 0, amp: 0, dir: Math.random() < .5 ? -1 : 1 };
  function loop(t) {
    if (!t0) { t0 = t; last = t; }
    acc += Math.min(50, t - last); last = t;
    while (queue.length && t - t0 >= next) { spawn(queue.shift()); next += 42; }
    let n = 0; while (acc >= DT && n < 8) { step(); acc -= DT; n++; }
    if (n === 8) acc = 0;
    draw(Math.min(1, acc / DT));
    const busy = queue.length || coins.some(c => !c.sleep);
    // the pile counts as settled once every coin sleeps, or a few seconds after the last one dropped
    if (queue.length) tDone = 0; else if (!tDone) tDone = t;
    if (!busy || (tDone && t - tDone > 3500)) settled = true;
    raf = busy && visible ? requestAnimationFrame(loop) : 0;
    if (!raf) { coins.forEach(c => { c.ox = c.x; c.oy = c.y; }); draw(1); }
  }
  function wake() { if (started && !raf && visible) { last = 0; t0 = t0 || 0; raf = requestAnimationFrame(t => { last = t; if (!t0) t0 = t; loop(t); }); } }
  function pour() { started = true; settled = false; tDone = 0; shake.amp = 0; coins.length = 0; fill(); t0 = 0; next = 0; if (reduce || calmOn()) { started = true; settle(); } else wake(); }
  function settle() { while (queue.length) { spawn(queue.shift()); for (let k = 0; k < 10; k++) step(); } for (let k = 0; k < 1500 && coins.some(c => !c.sleep); k++) step(); coins.forEach(c => { c.ox = c.x; c.oy = c.y; }); settled = true; draw(1); }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }).observe(hero);
  $('#repour').addEventListener('click', pour);
  // once every coin has landed, scrolling knocks the ledge: it jolts sideways and the pile sways and settles
  // distance is measured since the last knock, so slow trackpad or touch scrolling (a pixel or two per event) still counts
  let kickY = scrollY, lastKick = 0;
  addEventListener('scroll', () => {
    const now = performance.now();
    if (reduce || calmOn() || !visible || !settled || !coins.length) { kickY = scrollY; return; }
    const dy = Math.abs(scrollY - kickY);
    if (now - lastKick < 160 || dy < 6) return;
    lastKick = now; kickY = scrollY;
    shake.amp = Math.min(2.4, shake.amp * .5 + .7 + dy / 45); shake.t = 0; shake.dir = -shake.dir;
    const hop = Math.min(1.4, .35 + dy / 120);
    for (const c of coins) {
      if (c.y > L.y + 2) { if (dy > 25) { c.sleep = false; c.still = 0; } continue; }
      c.sleep = false; c.still = 0;
      c.py = c.y + hop * (.75 + Math.random() * .5);               // the whole pile lifts a little, not each coin at random
      c.wphi += (Math.random() - .5) * .06 * hop;
    }
    key.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${shake.dir * shake.amp * 2.2}px) rotate(${shake.dir * .4}deg)` },
      { transform: `translateX(${-shake.dir * shake.amp * 1.2}px)` }, { transform: 'translateX(0)' }], { duration: 520, easing: 'ease-out' });
    wake();
  }, { passive: true });
  addEventListener('resize', () => {
    size(); const d = measure();
    coins.forEach(c => { c.x += d.dx; c.px += d.dx; c.ox += d.dx; c.y += d.dy; c.py += d.dy; c.oy += d.dy; });
    draw(1); wake();
  });
  fill();
  // start pouring once the caption is on screen (below the fold on phones)
  window.calmCoins = () => { if (!settled) { started = true; settle(); } };
  if (reduce || calmOn()) { started = true; settle(); }
  else { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); started = true; setTimeout(() => { measure(); wake(); }, 250); } }, { threshold: .5 }); io.observe(key); }
})();

/* ---------- scroll cue ---------- */
const scrollCue = $('#scrollCue');
const cueCheck = () => scrollCue.classList.toggle('gone', scrollY > 40);
addEventListener('scroll', cueCheck, { passive: true }); cueCheck();

/* ---------- calm mode ---------- */
const calmT = $('#calmT');
calmT.checked = calmOn();
calmT.addEventListener('change', () => {
  document.documentElement.classList.toggle('calm', calmT.checked);
  try { localStorage.setItem('calm', calmT.checked ? '1' : '0'); } catch (e) {}
  if (calmT.checked && window.calmCoins) window.calmCoins();
});
