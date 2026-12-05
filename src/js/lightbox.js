import { $, $$, esc, touch, clamp } from './utils.js';
import { state } from './state.js';
import { CONFIG } from './config.js';
import { media } from './artwork.js';

/* ---------- project cards: tilt + lightbox ---------- */
export function initLightbox() {
  let lbI = 0, lastFocus = null; const lb = $('#lb');
  function fillLB() { const p = CONFIG.projects[lbI]; $('#lbStage').innerHTML = `<div class="thumb">${media(p)}</div>`; $('#lbCat').textContent = p.c; $('#lbTitle').textContent = p.t; $('#lbDesc').textContent = p.d; $('#lbCount').textContent = `${lbI + 1} / ${CONFIG.projects.length}`; $('#lbDrive').href = p.link || CONFIG.driveUrl; $('#lbTags').innerHTML = (p.tags || []).map(t => `<span>${esc(t)}</span>`).join(''); }
  function openLB(i) { lbI = i; fillLB(); lastFocus = document.activeElement; lb.classList.add('on'); state.lbOpen = true; document.body.style.overflow = 'hidden'; $('#lbX').focus(); }
  function closeLB() { lb.classList.remove('on'); state.lbOpen = false; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); }
  const stepLB = d => { lbI = (lbI + d + CONFIG.projects.length) % CONFIG.projects.length; const st = $('#lbStage'); st.animate([{ opacity: 0, transform: `translateX(${d * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.9,.2,1)' }); fillLB(); };

  $$('.card').forEach(c => {
    // tilt is measured on the non-moving .cw wrapper (the card itself lifts/rotates,
    // so measuring it caused feedback jitter and hover flicker at the edges)
    const w = c.parentElement; let raf = 0, ev = null;
    const apply = () => { raf = 0; const r = w.getBoundingClientRect(), x = clamp((ev.clientX - r.left) / r.width, 0, 1), y = clamp((ev.clientY - r.top) / r.height, 0, 1); c.style.setProperty('--ry', ((x - .5) * 10) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 8) + 'deg'); c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); };
    w.addEventListener('pointermove', e => { if (touch || e.pointerType !== 'mouse') return; ev = e; if (!raf) raf = requestAnimationFrame(apply); });
    w.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); raf = 0; c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    c.onclick = () => openLB(+c.dataset.i);
  });
  $('#lbX').onclick = closeLB; $('#lbPrev').onclick = () => stepLB(-1); $('#lbNext').onclick = () => stepLB(1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => { if (!state.lbOpen) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowRight') stepLB(1); if (e.key === 'ArrowLeft') stepLB(-1); });
}
