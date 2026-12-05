import { $, clamp, reduce } from './utils.js';
import { state } from './state.js';

/* ---------- smooth scroll (wheel) ---------- */
let sTarget = scrollY, sCur = scrollY, wheeling = false;
const maxS = () => document.documentElement.scrollHeight - innerHeight;

function goTo(y) { if (reduce) { scrollTo(0, y); return; } if (!wheeling) sCur = scrollY; sTarget = clamp(y, 0, maxS()); wheeling = true; }
function anchorY(id) { const el = document.getElementById(id); if (!el) return 0; let y = el.getBoundingClientRect().top + scrollY; if (id === 'projects' && state.pinOn) y += el.offsetHeight - innerHeight; if (id !== 'home' && id !== 'projects') y -= 40; return id === 'home' ? 0 : y; }

export function initSmoothScroll() {
  if (!reduce) addEventListener('wheel', e => { if (e.ctrlKey || state.lbOpen || document.body.classList.contains('loading')) return; e.preventDefault(); if (!wheeling) { sCur = sTarget = scrollY; } sTarget = clamp(sTarget + e.deltaY * (e.deltaMode === 1 ? 36 : 1), 0, maxS()); wheeling = true; }, { passive: false });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1); if (!id || !document.getElementById(id)) return;
    e.preventDefault(); $('#nav').classList.remove('open');
    if (a.dataset.book) { const m = $('#form').querySelector('[name=msg]'); if (!m.value) m.value = `Hi! I'm interested in your ${a.dataset.book} service. `; }
    goTo(anchorY(id));
  });
  $('#burger').onclick = () => $('#nav').classList.toggle('open');
}

/* called every frame from the main loop */
export function tickScroll() {
  if (wheeling) { sCur += (sTarget - sCur) * .095; if (Math.abs(sTarget - sCur) < .5) { sCur = sTarget; wheeling = false; } scrollTo(0, sCur); }
}
