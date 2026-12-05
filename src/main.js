/* Recreation of the reference: cinematic dark + glowing red, warp-speed ember field,
   loader → hero → stats → 3D project tunnel → about → services → skills → arsenal → contact */
import './styles/main.css';

import { $, lerp } from './js/utils.js';
import { state } from './js/state.js';
import { renderContent } from './js/render.js';
import { initReveal } from './js/reveal.js';
import { initLoader } from './js/loader.js';
import { initSmoothScroll, tickScroll } from './js/smoothScroll.js';
import { initServices } from './js/services.js';
import { initLightbox } from './js/lightbox.js';
import { initContact } from './js/contact.js';
import { initParticles, sizeParticles, drawParticles } from './js/particles.js';
import { initScrollScenes, layoutProjects, scrub } from './js/scrollScenes.js';
import { initPendulum, swing } from './js/pendulum.js';
import { initShatter } from './js/shatter.js';
import { initTextShatter } from './js/textShatter.js';

renderContent();
const shatter = initShatter($('#pin'));
const textShatter = initTextShatter();
initPendulum();
initReveal();
initLoader({ onOpen: () => shatter.start() });
initSmoothScroll();
initServices();
initLightbox();
initContact();
initParticles();
initScrollScenes();

/* ---------- main loop ---------- */
let lt = performance.now(), lastY = scrollY;
function loop(t) {
  const dt = Math.min(.05, (t - lt) / 1000); lt = t; state.T += dt;
  tickScroll();
  const dy = scrollY - lastY; lastY = scrollY; state.vel = lerp(state.vel, dy / Math.max(dt, .001) * .016 * 60, .2);
  if (!document.hidden) { drawParticles(dt); scrub(); swing(dt); shatter.tick(t); textShatter.tick(); }
  requestAnimationFrame(loop);
}
let rz;
addEventListener('resize', () => { sizeParticles(); clearTimeout(rz); rz = setTimeout(() => { layoutProjects(); scrub(); }, 120); });
addEventListener('load', () => { layoutProjects(); scrub(); });
layoutProjects(); requestAnimationFrame(loop);
