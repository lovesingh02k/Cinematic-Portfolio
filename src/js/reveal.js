import { $, $$, clamp } from './utils.js';
import { kick } from './pendulum.js';

export function initReveal() {
  /* ---------- reveal observer (re-plays when scrolling back) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('in', e.isIntersecting); if (e.isIntersecting && e.target.id === 'hang') kick(.09); }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.sh').forEach(el => io.observe(el));

  /* ---------- stats count-up ---------- */
  const statIO = new IntersectionObserver(es => es.forEach(e => {
    const spans = $$('.snum span');
    if (e.isIntersecting) {
      spans.forEach(s => { const n = +s.dataset.n, t0 = performance.now(), D = 1800; const step = t => { const k = clamp((t - t0) / D); s.textContent = Math.round(n * (1 - Math.pow(2, -10 * k))); if (k < 1 && s._run) requestAnimationFrame(step); }; s._run = 1; requestAnimationFrame(step); });
    } else spans.forEach(s => { s._run = 0; s.textContent = '0'; });
  }), { threshold: .35 });
  statIO.observe($('#spanel'));
}
