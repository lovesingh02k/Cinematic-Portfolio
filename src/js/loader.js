import { $, clamp, easeIO, reduce } from './utils.js';
import { state } from './state.js';

/* ---------- loader ---------- */
export function initLoader({ onOpen } = {}) {
  const hn = $('#hname');
  const ldText = $('#ldText'), final = ldText.textContent, glyph = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&@$';
  let scr = 0;
  const scrT = setInterval(() => { scr += .035; ldText.textContent = [...final].map((c, i) => c === ' ' || i / final.length < scr ? c : glyph[Math.random() * glyph.length | 0]).join(''); if (scr >= 1) { clearInterval(scrT); ldText.textContent = final; } }, 45);
  const L = $('#loader'), cnt = $('.ld-count'); const LD = reduce ? 300 : 2000, l0 = performance.now();
  (function lt(t) {
    const k = clamp((t - l0) / LD); cnt.textContent = Math.round(easeIO(k) * 100); if (k < 1) return requestAnimationFrame(lt);
    L.classList.add('glitch'); setTimeout(() => { L.classList.remove('glitch'); L.classList.add('open'); }, reduce ? 0 : 520);
    setTimeout(() => { L.classList.add('split'); document.body.classList.remove('loading'); document.body.classList.add('loaded'); state.burst = 2.2; onOpen && onOpen(); setTimeout(() => { hn.classList.add('gl'); setTimeout(() => hn.classList.remove('gl'), 500); }, 1100); }, reduce ? 0 : 880);
    setTimeout(() => { L.classList.add('done'); document.body.classList.add('settled'); }, reduce ? 100 : 2100);
  })(l0);
  setInterval(() => { if (document.hidden || state.shatterS > .01) return; hn.classList.add('gl'); setTimeout(() => hn.classList.remove('gl'), 480); }, 6500);
}
