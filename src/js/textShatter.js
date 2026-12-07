import { $, $$, clamp, mulberry, reduce, touch } from './utils.js';
const LITE = touch || innerWidth < 760; // phones: skip per-word blur (a repaint per word per frame)
import { state } from './state.js';

/* =====================================================================
   Hero text shatter — runs on the SAME progress as the portrait
   (state.shatterS) so the name, tagline and buttons crack and blow apart
   together with the glass. Pieces nearest the impact point go first.
   Each piece is wrapped in a .shw span so the shatter transform never
   fights the intro CSS transitions on the inner elements.
   ===================================================================== */
const CRACK = .16, SEP0 = .12, SPREAD = .5;
let pieces = [], measured = false, applied = false, lastS = 0, hn = null, glitched = false;

function wrap(node, cls = 'shw') { const w = document.createElement('span'); w.className = cls; node.replaceWith(w); w.append(node); return w; }
function splitWords(el) {
  [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(tok => { if (!tok) return; if (/^\s+$/.test(tok)) { f.append(tok); return; } const s = document.createElement('span'); s.className = 'shw'; s.textContent = tok; f.append(s); });
      n.replaceWith(f);
    } else if (n.nodeType === 1) wrap(n);
  });
}

export function initTextShatter() {
  if (reduce) return { tick() {} };
  hn = $('#hname');
  $$('#hname .ch').forEach(ch => wrap(ch));
  ['.hcopy .kick', '.hcopy .hrole', '.hcopy .hdesc'].forEach(s => { const el = $(s); el && splitWords(el); });
  $$('.hcopy .hbtns .btn').forEach(b => wrap(b));
  pieces = $$('.hcopy .shw').map((el, k) => ({ el, k, big: !!el.closest('#hname') }));
  addEventListener('resize', () => { measured = false; });
  return { tick };
}

function measure() {
  const ix = state.impactX, iy = state.impactY, R = mulberry(11);
  let maxD = 1;
  pieces.forEach(p => { const r = p.el.getBoundingClientRect(); p.cx = r.left + r.width / 2; p.cy = r.top + r.height / 2; p.d = Math.hypot(p.cx - ix, p.cy - iy); maxD = Math.max(maxD, p.d); });
  pieces.forEach(p => {
    let dx = (p.cx - ix) / (p.d || 1) + (R() - .5) * .9, dy = (p.cy - iy) / (p.d || 1) + (R() - .5) * .9 - .25;
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const sgn = () => (R() < .5 ? -1 : 1);
    Object.assign(p, {
      dx, dy, fly: (p.big ? 260 : 180) + R() * 420, grav: 160 + R() * 320, z: 80 + R() * 520,
      rx: sgn() * (40 + R() * 200), ry: sgn() * (40 + R() * 260), rz: sgn() * (20 + R() * 220),
      delay: .04 + (p.d / maxD) * .36 + R() * .07,
    });
  });
  measured = true;
}

function tick() {
  const s = state.shatterS;
  if (s <= .0005) {
    if (applied) { pieces.forEach(p => { p.el.style.transform = ''; p.el.style.opacity = ''; p.el.style.filter = ''; p.el.style.visibility = ''; p.gone = false; }); applied = false; }
    measured = false; glitched = false; lastS = 0; return;
  }
  if (!measured) measure();
  const crack = clamp(s / CRACK), sep = clamp((s - SEP0) / (1 - SEP0));
  // chromatic glitch on the name the moment the glass cracks
  if (!glitched && s > .02) { glitched = true; hn.classList.add('gl'); setTimeout(() => hn.classList.remove('gl'), 480); }
  const shaking = crack > 0 && sep < .3;
  if (!shaking && Math.abs(s - lastS) < .0004) return;
  lastS = s; applied = true;
  const T = state.T;
  for (const p of pieces) {
    const lt = clamp((sep - p.delay) / (1 - SPREAD));
    // fully flown away: drop the 3D transform so it stops being a GPU layer
    if (lt >= 1) { if (!p.gone) { p.gone = true; p.el.style.transform = ''; p.el.style.filter = ''; p.el.style.opacity = '0'; p.el.style.visibility = 'hidden'; } continue; }
    if (p.gone) { p.gone = false; p.el.style.visibility = ''; }
    const j = lt > 0 ? 0 : crack * (1 - clamp(sep / .3)) * (p.big ? 3 : 2);
    const e = 1 - Math.pow(1 - lt, 3);
    const tx = p.dx * p.fly * e + Math.sin(T * 71 + p.k * 1.7) * j;
    const ty = p.dy * p.fly * e + lt * lt * p.grav + Math.cos(T * 63 + p.k * 2.3) * j * .7;
    p.el.style.transform = `perspective(700px) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${(p.z * e).toFixed(1)}px) rotateX(${(p.rx * e).toFixed(1)}deg) rotateY(${(p.ry * e).toFixed(1)}deg) rotateZ(${(p.rz * e).toFixed(1)}deg)`;
    p.el.style.opacity = (1 - Math.pow(lt, 1.4)).toFixed(3);
    if (!LITE) p.el.style.filter = lt > 0 ? `blur(${(lt * 6).toFixed(1)}px)` : '';
  }
}
