import { $$ } from './utils.js';

/* ---------- services accordion ---------- */
export function initServices() {
  $$('.svc-h').forEach(b => b.onclick = () => {
    const s = b.parentElement, open = !s.classList.contains('open');
    $$('.svc.open').forEach(o => { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
    if (open) { s.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });
}
