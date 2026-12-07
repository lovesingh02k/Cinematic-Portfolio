import { $, clamp } from './utils.js';
import { state } from './state.js';

/* ---------- hanging photo: grab, drag, stretch, rotate, throw — and snap ----------
   The photo's top-centre point P hangs from the nail (origin of .hbody) on an
   elastic spring. Drag it anywhere — the strings stretch, redden and tremble —
   and pull far enough and they SNAP: the photo falls with gravity (catch it
   mid-air if you can), the broken strings recoil, and a fresh photo drops back
   onto the nail. The corner grip scales/rotates; double-click resets.
   phase: 'hang' (on strings) | 'loose' (strings broken, falling) | 'drop' (re-hanging) */
const REST = { x: 0, y: 96 }, BASE_ROT = 3 * Math.PI / 180, G = 2600;
const P = { x: REST.x, y: REST.y }, V = { x: 0, y: 0 };
let rot = BASE_ROT, av = 0, spin = 0;
let scale = 1, scaleT = 1, userRot = 0, userRotT = 0;
let mode = null, grab = null, last = null, phase = 'hang', looseT = 0, strAlpha = 1;
let hang, body, photo, path, sparkG, origin = { x: 0, y: 0 }, L0 = 0;
let ends = [], sparks = [];

export function kick(v) { if (phase === 'hang') V.x += v * 900; }

const local = e => ({ x: e.clientX - origin.x, y: e.clientY - origin.y });
const breakLen = () => clamp(innerWidth * .42, 260, 560);   // rope length at which it snaps
const svgEl = n => document.createElementNS('http://www.w3.org/2000/svg', n);

export function initPendulum() {
  hang = $('#hang'); body = $('#hbody'); photo = hang.querySelector('.photo');
  const old = hang.querySelector('.strings');
  const svg = svgEl('svg'); svg.setAttribute('class', 'strings live'); svg.setAttribute('aria-hidden', 'true');
  path = svgEl('path'); path.setAttribute('fill', 'none'); path.setAttribute('stroke-linecap', 'round');
  sparkG = svgEl('g'); sparkG.setAttribute('stroke-linecap', 'round');
  svg.append(path, sparkG); old.replaceWith(svg);

  const grip = document.createElement('span');
  grip.className = 'ph-grip'; grip.title = 'Drag to resize / rotate';
  grip.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M21 13v8h-8M21 21L13 13M3 11V3h8M3 3l8 8"/></svg>';
  photo.append(grip);
  photo.title = 'Grab me — drag, throw, stretch… pull hard and it snaps';
  photo.querySelectorAll('img').forEach(i => i.draggable = false);

  const down = (e, m) => {
    if (phase === 'drop') return;
    e.preventDefault(); e.stopPropagation();
    const r = body.getBoundingClientRect(); origin = { x: r.left, y: r.top };
    const p = local(e);
    mode = m; photo.setPointerCapture(e.pointerId); hang.classList.add('grabbing');
    if (m === 'move') { grab = { x: p.x - P.x, y: p.y - P.y }; spin *= .2; }
    else { const dx = p.x - P.x, dy = p.y - P.y; grab = { d: Math.hypot(dx, dy), a: Math.atan2(dy, dx), s: scaleT, r: userRotT }; }
    last = { x: p.x, y: p.y, t: performance.now() };
  };
  photo.addEventListener('pointerdown', e => down(e, e.target.closest('.ph-grip') ? 'size' : 'move'));
  photo.addEventListener('pointermove', e => {
    if (!mode) return;
    const p = local(e), now = performance.now(), dt = Math.max(.008, (now - last.t) / 1000);
    if (mode === 'move') {
      const nx = p.x - grab.x, ny = p.y - grab.y;
      V.x = V.x * .5 + (nx - P.x) / dt * .5; V.y = V.y * .5 + (ny - P.y) / dt * .5;  // smoothed throw velocity
      P.x = nx; P.y = ny;
    } else {
      const dx = p.x - P.x, dy = p.y - P.y;
      scaleT = clamp(grab.s * Math.hypot(dx, dy) / grab.d, .55, 2);
      userRotT = grab.r + (Math.atan2(dy, dx) - grab.a);
    }
    last = { x: p.x, y: p.y, t: now };
  });
  photo.addEventListener('pointerup', release); photo.addEventListener('pointercancel', release);
  photo.addEventListener('dblclick', () => { if (phase !== 'hang') return; scaleT = 1; userRotT = 0; V.y -= 300; });
  hang.addEventListener('pointermove', e => { if (!mode && phase === 'hang' && e.pointerType === 'mouse') V.x += clamp(e.movementX || 0, -30, 30) * 2.2; }, { passive: true });
  L0 = Math.hypot(photo.offsetWidth * .4, REST.y + 6);
}

function release(e) {
  if (!mode) return;
  if (performance.now() - last.t > 90) { V.x *= .2; V.y *= .2; }  // held still before release = no throw
  V.x = clamp(V.x, -4000, 4000); V.y = clamp(V.y, -4000, 4000);
  if (phase === 'loose') spin = clamp(V.x * .004, -9, 9);
  mode = null; hang.classList.remove('grabbing');
  try { photo.releasePointerCapture(e.pointerId); } catch { /* already released */ }
}

/* top attachment points of the photo, in nail space */
function anchors() {
  const c = Math.cos(rot), s = Math.sin(rot), hx = photo.offsetWidth * .4 * scale, hy = 6 * scale;
  return [-1, 1].map(sx => ({ x: P.x + sx * hx * c - hy * s, y: P.y + sx * hx * s + hy * c }));
}

function snap() {
  phase = 'loose'; looseT = 0; hang.classList.add('loose');
  const a = anchors();
  // each string breaks in the middle: the nail half recoils, sparks fly at the break
  ends = a.map(p => ({ x: p.x * .5, y: p.y * .5, vx: -p.x * 9, vy: -p.y * 9 }));
  for (const p of a) for (let i = 0; i < 9; i++) {
    const ang = Math.random() * Math.PI * 2, sp = 250 + Math.random() * 650;
    sparks.push({ x: p.x * .5, y: p.y * .5, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: .35 + Math.random() * .35, t: 0 });
  }
  spin = clamp(V.x * .004 + (Math.random() - .5) * 4, -9, 9);
  state.burst = Math.max(state.burst, .7);
  hang.classList.add('snapped'); setTimeout(() => hang.classList.remove('snapped'), 450);
}

function respawn() {
  // a fresh photo falls in from above the viewport and is caught by the nail
  const r = body.getBoundingClientRect();
  phase = 'drop'; mode = null; hang.classList.remove('loose', 'grabbing');
  P.x = REST.x; P.y = -r.top - photo.offsetHeight - 60; V.x = 0; V.y = 600;
  rot = BASE_ROT + (Math.random() - .5) * .3; av = 0; spin = 0;
  scale = scaleT = 1; userRot = userRotT = 0; strAlpha = 0;
}

export function swing(dt) {
  if (!photo) return;
  // off-screen and just hanging: nothing to simulate or paint
  if (phase === 'hang' && !mode && !sparks.length && !hang.classList.contains('in')) return;

  if (phase === 'loose') {
    looseT += dt;
    if (mode !== 'move') {                       // free fall (unless caught)
      V.y += G * dt; V.x *= 1 - .4 * dt;
      P.x += V.x * dt; P.y += V.y * dt; rot += spin * dt;
    } else { V.x *= .9; V.y *= .9; rot += (BASE_ROT + clamp(V.x * .0004, -.6, .6) - rot) * Math.min(1, dt * 8); }
    const top = photo.getBoundingClientRect().top;
    if ((mode !== 'move' && top > innerHeight + 40) || looseT > (mode === 'move' ? 12 : 4)) respawn();
  } else if (phase === 'drop') {
    V.y += G * dt; P.y += V.y * dt;
    av += (-(rot - BASE_ROT) * 60 - av * 4) * dt; rot += av * dt;
    if (P.y >= REST.y) { phase = 'hang'; V.x = (Math.random() - .5) * 220; }   // caught — keeps its momentum, bounces on the spring
  } else {
    if (mode !== 'move') {
      const ax = -60 * (P.x - REST.x) - 4.2 * V.x + Math.sin(state.T * 1.1) * 6 - state.vel * .02;
      const ay = -60 * (P.y - REST.y) - 4.2 * V.y;
      V.x += ax * dt; V.y += ay * dt; P.x += V.x * dt; P.y += V.y * dt;
    } else { V.x *= .9; V.y *= .9; }
    const target = BASE_ROT + userRot + Math.atan2(P.x, Math.max(60, P.y)) * .85 + clamp(V.x * .00035, -.5, .5);
    av += (-(rot - target) * 110 - av * 9) * dt; rot += av * dt;
  }
  scale += (scaleT - scale) * Math.min(1, dt * 14); userRot += (userRotT - userRot) * Math.min(1, dt * 14);

  // strings
  let d = '', strain = 0, warn = 0;
  if (phase === 'hang') {
    strAlpha = Math.min(1, strAlpha + dt * 4);
    const rest = L0 * scale ** .5, a = anchors();
    for (const p of a) {
      const len = Math.hypot(p.x, p.y), k = len / rest;
      strain = Math.max(strain, k); warn = Math.max(warn, len / breakLen());
      if (k < 1) { const sag = Math.sqrt(Math.max(0, rest * rest - len * len)) * .5; d += `M0 0Q${p.x / 2} ${p.y / 2 + sag} ${p.x} ${p.y}`; }
      else d += `M0 0L${p.x} ${p.y}`;
    }
    if (mode === 'move' && warn >= 1) snap();
  } else if (phase === 'loose') {
    // broken halves recoil back to the nail and dangle
    for (const e of ends) {
      e.vx += (-e.x * 80 - e.vx * 7) * dt; e.vy += (-(e.y - 40) * 80 - e.vy * 7) * dt;
      e.x += e.vx * dt; e.y += e.vy * dt;
      d += `M0 0Q${e.x * .4} ${e.y * .6} ${e.x} ${e.y}`;
    }
    strAlpha = Math.max(0, 1 - looseT / 1.4);
  }
  path.setAttribute('d', d);
  const t = phase === 'hang' ? clamp((strain - 1.2) / 1.6, 0, 1) : 1;  // white -> hot red as it stretches
  path.setAttribute('stroke', `rgb(${216 + 39 * t | 0},${216 - 170 * t | 0},${216 - 165 * t | 0})`);
  path.setAttribute('stroke-width', (phase === 'hang' ? 1.5 * clamp(1 / strain ** .6, .45, 1) : 1.3).toFixed(2));
  path.setAttribute('opacity', ((.8 + .2 * t) * strAlpha).toFixed(2));

  // about to snap: the photo trembles
  const shake = phase === 'hang' && mode === 'move' ? clamp((warn - .78) / .22, 0, 1) : 0;
  const jx = shake ? (Math.random() - .5) * 5 * shake : 0, jy = shake ? (Math.random() - .5) * 5 * shake : 0;
  photo.style.transform = `translate(${P.x + jx}px,${P.y + jy}px) rotate(${rot}rad) scale(${scale})`;

  // sparks
  if (sparks.length) {
    let h = '';
    sparks = sparks.filter(s => (s.t += dt) < s.life);
    for (const s of sparks) {
      s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const f = 1 - s.t / s.life;
      h += `<line x1="${s.x}" y1="${s.y}" x2="${s.x - s.vx * .025}" y2="${s.y - s.vy * .025}" stroke="rgb(255,${150 + 100 * f | 0},${90 * f | 0})" stroke-width="${(2 * f + .4).toFixed(2)}" opacity="${f.toFixed(2)}"/>`;
    }
    sparkG.innerHTML = h;
  } else if (sparkG.firstChild) sparkG.innerHTML = '';
}
