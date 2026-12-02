'use strict';
/* ---------- filing status (shared by brackets, gains, summary) ---------- */
$$('[data-filing]').forEach(c => {
  [['single', 'Single'], ['joint', 'Married, jointly']].forEach(([f, t]) => {
    const b = el('button', '', t); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.f = f;
    b.setAttribute('aria-checked', String(f === 'single'));
    b.addEventListener('click', () => setFiling(f));
    c.appendChild(b);
  });
});
function setFiling(f) {
  state.filing = f;
  $$('[data-filing] button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.f === f)));
  syncPersonal();
}
