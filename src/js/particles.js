import { $, clamp, lerp, reduce, mulberry, touch } from './utils.js';
import { state } from './state.js';

/* ---------- particle engine (behind + front canvases) ---------- */
let cv, cx, cf, fx;
let W = 0, H = 0, DPR = 1;
let P = [], ORBS = [], FORBS = [], SP, BOK, R;
const STREAKS = []; let nextStreak = 1.5;
let mx = 0, my = 0;
/* phones: 1x backing store (glow sprites are soft anyway), fewer particles, no front canvas */
const LITE = touch || innerWidth < 760;

function sprite(rgb, core) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, core); gr.addColorStop(.18, `rgba(${rgb},.95)`); gr.addColorStop(.45, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; }
export function sizeParticles() { DPR = LITE ? 1 : Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; [cv, cf].forEach(c => { c.width = W * DPR; c.height = H * DPR; }); if (LITE) { cf.width = cf.height = 1; cf.style.display = 'none'; } cx.setTransform(DPR, 0, 0, DPR, 0, 0); fx.setTransform(DPR, 0, 0, DPR, 0, 0); }
const newP = (p, far) => { p.x = (R() * 2 - 1) * 1.8; p.y = (R() * 2 - 1) * 1.2; p.z = far ? 1 : R() * .95 + .05; p.s = .5 + R() * 1.8; p.k = R() < .08 ? 3 : (R() * 3 | 0); p.tw = R() * 6.28; p.vy = -(.01 + R() * .04); p.px = null; return p; };

export function initParticles() {
  cv = $('#bg'); cx = cv.getContext('2d'); cf = $('#fg'); fx = cf.getContext('2d');
  SP = [sprite('255,40,30', '#fff3e0'), sprite('255,110,40', '#fff6dc'), sprite('255,20,40', '#ffd6d6'), sprite('255,200,190', '#ffffff')];
  BOK = sprite('255,30,30', 'rgba(255,120,90,1)');
  sizeParticles();
  const N = reduce ? 60 : (LITE ? 85 : 320); R = mulberry(42);
  for (let i = 0; i < N; i++) P.push(newP({}));
  ORBS = Array.from({ length: LITE ? 4 : 9 }, () => ({ x: R(), y: R(), r: 30 + R() * 70, vx: (R() - .5) * .008, vy: (R() - .5) * .006, ph: R() * 6.28, d: .3 + R() * .7 }));
  FORBS = Array.from({ length: LITE ? 0 : 3 }, () => ({ x: R(), y: R(), r: 50 + R() * 60, vx: (R() - .5) * .01, vy: (R() - .5) * .008, ph: R() * 6.28, d: 1.4 }));
  addEventListener('pointermove', e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; }, { passive: true });
}

export function drawParticles(dt) {
  const vel = state.vel;
  cx.clearRect(0, 0, W, H); if (!LITE) fx.clearRect(0, 0, W, H);
  cx.globalCompositeOperation = 'lighter'; fx.globalCompositeOperation = 'lighter';
  state.smx = lerp(state.smx, mx, .05); state.smy = lerp(state.smy, my, .05);
  const smx = state.smx, smy = state.smy;
  const warp = clamp(Math.abs(vel) * .0016 + state.burst, 0, 4.5), dir = vel < -2 ? -1 : 1;
  const zs = (.04 + warp * .55) * (state.burst > 0 ? 1 : dir);
  const f = Math.min(W, H) * .75, cX = W / 2 - smx * 40, cY = H / 2 - smy * 30;
  for (const p of P) {
    p.z -= zs * dt; p.y += p.vy * dt * (1 - Math.min(warp, 1) * .8); p.tw += dt * 3;
    if (p.z < .03 || p.z > 1.02 || p.y < -1.4) { newP(p, p.z <= .03 || p.y < -1.4); if (p.z > 1.02) p.z = .05; p.px = null; }
    const sx = cX + p.x / p.z * f * .5, sy = cY + p.y / p.z * f * .5;
    if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) { newP(p, true); continue; }
    const s = Math.min(16, p.s / p.z * .9), a = clamp((1 - p.z) * 1.5) * (.65 + .35 * Math.sin(p.tw));
    if (warp > .12 && p.px != null) { cx.globalAlpha = a * clamp(warp * .7); cx.strokeStyle = p.k === 1 ? '#ff7a3a' : '#ff3a2a'; cx.lineWidth = Math.max(.6, s * .35); cx.beginPath(); cx.moveTo(p.px, p.py); cx.lineTo(sx, sy); cx.stroke(); }
    cx.globalAlpha = a; const S = s * (p.k === 3 ? 2.2 : 2.6); cx.drawImage(SP[p.k], sx - S, sy - S, S * 2, S * 2);
    p.px = sx; p.py = sy;
  }
  const orb = (o, ctx, amp) => { o.x += o.vx * dt; o.y += o.vy * dt - vel * .00004 * o.d; o.ph += dt * .8; if (o.x < -.15) o.x = 1.15; if (o.x > 1.15) o.x = -.15; if (o.y < -.15) o.y = 1.15; if (o.y > 1.15) o.y = -.15; const a = (.35 + .25 * Math.sin(o.ph)) * amp, r = o.r * (1 + .15 * Math.sin(o.ph * 1.3)); ctx.globalAlpha = a; ctx.drawImage(BOK, o.x * W - r - smx * 60 * o.d, o.y * H - r - smy * 40 * o.d, r * 2, r * 2); };
  ORBS.forEach(o => orb(o, cx, 1)); FORBS.forEach(o => orb(o, fx, .55));
  nextStreak -= dt * (1 + warp); if (nextStreak <= 0 && !reduce) { nextStreak = 1.8 + R() * 3.5; const fromL = R() < .5; STREAKS.push({ x: fromL ? -.2 : 1.2, y: R() * .9, vx: (fromL ? 1 : -1) * (1.1 + R() * .8), vy: (R() - .3) * .25, len: 180 + R() * 260, life: 1 }); }
  for (let i = STREAKS.length - 1; i >= 0; i--) {
    const s = STREAKS[i]; s.x += s.vx * dt * .6; s.y += s.vy * dt * .6; s.life -= dt * .45; if (s.life <= 0 || s.x < -.4 || s.x > 1.4) { STREAKS.splice(i, 1); continue; }
    const x = s.x * W, y = s.y * H, ang = Math.atan2(s.vy, s.vx), tx = x - Math.cos(ang) * s.len, ty = y - Math.sin(ang) * s.len, g = cx.createLinearGradient(tx, ty, x, y); g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(.8, 'rgba(255,70,40,.55)'); g.addColorStop(1, 'rgba(255,230,210,.95)'); cx.globalAlpha = clamp(s.life * 1.5); cx.strokeStyle = g; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(x, y); cx.stroke();
  }
  cx.globalAlpha = 1; fx.globalAlpha = 1; state.burst = Math.max(0, state.burst - dt * 1.6);
}
