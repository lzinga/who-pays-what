'use strict';
/* ---------- init ---------- */
applyScale(SC_LO);
setLayers('fed');
setDef(0);
updNw();
buildPay();
syncPersonal();
renderHero();
applyStep(0);
requestAnimationFrame(() => { buildPay(); fitPotLabels(); onScroll(); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { buildPay(); fitPotLabels(); });
