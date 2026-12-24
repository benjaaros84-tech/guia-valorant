/* Movimiento: cada animación explica un cambio. Con «reducir movimiento» activado no se mueve nada. */
const CURVA = 'cubic-bezier(.16, 1, .3, 1)';
const anima = (el, k, o = {}) => el && !quieto() ? el.animate(k, { duration: 320, easing: CURVA, fill: 'backwards', ...o }) : null;

/* La raya de la pestaña activa se desliza desde la anterior */
const RAYAS = {};
function raya(clave, el) {
  if (!el) return;
  const r = { x: el.offsetLeft, w: el.offsetWidth }, a = RAYAS[clave];
  RAYAS[clave] = r;
  if (a && (a.x !== r.x || a.w !== r.w)) anima(el, [{ transform: `translateX(${a.x - r.x}px) scaleX(${a.w / r.w})` }, { transform: 'none' }], { pseudoElement: '::after' });
}

/* Los elementos que siguen visibles viajan a su lugar nuevo y los que vuelven aparecen */
function reordena(els, cambia) {
  const antes = new Map(els.map(e => [e, e.hidden ? null : e.getBoundingClientRect()]));
  els.forEach(e => e.getAnimations().forEach(a => a.cancel()));
  cambia();
  els.forEach(e => {
    if (e.hidden) return;
    const p = antes.get(e), r = e.getBoundingClientRect();
    if (r.top > innerHeight && (!p || p.top > innerHeight)) return;
    if (!p) anima(e, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }]);
    else if (p.left !== r.left || p.top !== r.top) anima(e, [{ transform: `translate(${p.left - r.left}px, ${p.top - r.top}px)` }, { transform: 'none' }], { duration: 380 });
  });
}
const aparecen = els => els.slice(0, 15).forEach((e, i) => anima(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 18 }));

/* Mueve la cámara de un plano: de un recuadro a otro */
function encuadra(svg, de, a) {
  const pon = v => svg.setAttribute('viewBox', v.map(n => +n.toFixed(2)).join(' '));
  if (!de || quieto()) return pon(a);
  const t0 = performance.now(); pon(de);
  const paso = t => {
    if (!svg.isConnected) return;
    const k = Math.max(0, Math.min(1, (t - t0) / 600)), s = 1 - (1 - k) ** 4;
    pon(a.map((v, i) => de[i] + (v - de[i]) * s));
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* Las fotos que tardan en bajar entran con un fundido; las que ya estaban guardadas, no */
let pintado = 0;
document.addEventListener('load', e => {
  if (e.target.matches?.('.carta img, .mini-v img, .video img, .tira img, .cuerpo') && performance.now() - pintado > 180) anima(e.target, [{ opacity: 0, offset: 0 }], { duration: 300 });
}, true);

/* Transición entre páginas: la carta elegida crece hasta ser la portada del agente, y al volver se encoge */
let turno = 0;
function transicion(tipo, pintar) {
  if (!document.startViewTransition || quieto() || document.hidden) return pintar();
  const yo = ++turno, raiz = document.documentElement;
  raiz.dataset.mov = tipo;
  const t = document.startViewTransition(pintar);
  t.ready.catch(() => {});
  t.finished.catch(() => {}).then(() => { if (yo === turno) { delete raiz.dataset.mov; $$('.carta').forEach(c => c.style.viewTransitionName = ''); } });
}
