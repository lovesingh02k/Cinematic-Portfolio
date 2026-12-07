import { $, $$, clamp, easeOut, easeIO, reduce, mulberry, touch } from './utils.js';
/* phones: entrance effects use flat 2D transforms (no per-element GPU layers) */
const LITE = touch || innerWidth < 760;
import { state } from './state.js';

/* ---------- scroll-scrubbed scenes ---------- */
let hglow, hero, hframe, portrait, hcopy, spanel, proj, pinEl, cws, svcs, sks, nav, links, arsenal;
let rest = [];

/* Layout cache. Per-frame getBoundingClientRect() after style writes forced a full
   layout many times per frame (the main cause of jank on phones). Positions are
   measured once (untransformed, via offsetTop) and refreshed only when the page
   resizes; per frame we just subtract scrollY. */
const SPY = ['projects', 'about', 'experience', 'services', 'skills', 'contact'];
let L = null, lastKey = '';
const docTop = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
const box = el => ({ top: docTop(el), h: el.offsetHeight });
function measure() {
  L = { heroH: hero.offsetHeight, spanel: box(spanel), proj: box(proj), cws: cws.map(box), svcs: svcs.map(box), sks: sks.map(box),
    spy: SPY.map(id => docTop(document.getElementById(id))) };
  lastKey = '';
}
export function invalidateLayout() { L = null; }
/* write a style only when it actually changes (no redundant style invalidation) */
const W = new WeakMap();
const set = (el, prop, v) => { let c = W.get(el); if (!c) W.set(el, c = {}); if (c[prop] !== v) { c[prop] = v; el.style[prop] = v; } };

export function initScrollScenes() {
  hglow = $('.hglow'); hero = $('.hero'); hframe = $('#hframe'); portrait = $('#portrait'); hcopy = $('.hcopy'); spanel = $('#spanel');
  proj = $('#projects'); pinEl = $('#projPin'); cws = $$('.cw');
  svcs = $$('.svc'); sks = $$('.sk'); nav = $('#nav'); links = $$('.links a'); arsenal = $('#arsenal');
  new ResizeObserver(invalidateLayout).observe(document.body);
  addEventListener('resize', invalidateLayout);
}

export function layoutProjects() {
  L = null; W.delete(proj); cws.forEach(c => W.delete(c));
  pinEl.classList.remove('stick'); proj.style.height = ''; cws.forEach(c => c.style.transform = '');
  pinEl.classList.add('stick'); state.pinOn = !reduce && innerWidth >= 900 && pinEl.scrollHeight <= innerHeight + 4; pinEl.classList.remove('stick');
  if (state.pinOn) { proj.style.height = (innerHeight * 3) + "px"; pinEl.classList.add('stick'); }
  const g = $('#grid').getBoundingClientRect(), gx = g.left + g.width / 2, gy = g.top + g.height / 2, rr = mulberry(9);
  rest = cws.map((c, i) => { const r = c.getBoundingClientRect(), dx = gx - (r.left + r.width / 2), dy = gy - (r.top + r.height / 2); const ang = Math.atan2(-dy || (rr() - .5), -dx || (rr() - .5)); const sp = innerWidth * (.32 + rr() * .18); return { dx, dy, bx: Math.cos(ang) * sp, by: Math.sin(ang) * sp * .7, bz: 250 + rr() * 350, ry: (dx > 0 ? 1 : -1) * (20 + rr() * 25), rx: (rr() - .5) * 30 }; });
}

const enterT = (b0, a = 1, b = .6) => clamp((innerHeight * a - (b0.top - scrollY)) / (innerHeight * (a - b)));

export function scrub() {
  if (!L) measure();
  const vh = innerHeight, { smx, smy } = state, sy = scrollY, loaded = document.body.classList.contains('loaded');
  // nothing moved since last frame -> nothing to do
  const key = sy + '|' + vh + '|' + innerWidth + '|' + smx.toFixed(3) + '|' + smy.toFixed(3) + '|' + state.shatterS.toFixed(4) + '|' + loaded;
  if (key === lastKey) return; lastKey = key;
  /* hero: first ~58% of the scroll = glass shatter (shatter.js / textShatter.js),
     then the empty frame tilts back, zooms and fades (exit) */
  const hp = clamp(sy / (L.heroH - vh));
  state.heroP = hp;
  const xp = reduce ? hp : clamp((hp - .34) / .42); // exit overlaps the tail of the shatter — no empty-frame pause
  if (loaded) {
    set(hframe, 'transform', xp > 0 ? `translateY(${(-xp * 14).toFixed(2)}%) rotateX(${(xp * 24).toFixed(2)}deg) scale(${(1 + xp * .12).toFixed(4)})` : '');
    set(hframe, 'opacity', xp > 0 ? String(clamp(1 - xp * 1.5)) : '');
    set(hcopy, 'transform', innerWidth > 760 ? `translateY(calc(-46% - ${(xp * 80).toFixed(1)}px))` : `translateY(${(-xp * 80).toFixed(1)}px)`);
    set(portrait, 'transform', `translateX(${innerWidth > 760 ? 0 : -42}%) translate(${(smx * -18).toFixed(1)}px,${(smy * -10 + xp * 60).toFixed(1)}px)`);
    set(hglow, 'filter', state.shatterS > 0 ? `opacity(${(1 - clamp((state.shatterS - .2) / .5)).toFixed(3)})` : ''); // key light dies with the photo
  }
  /* stats: fly out of depth */
  const d = (L.spanel.top - sy + L.spanel.h / 2 - vh / 2) / vh;
  if (d > 0) { const t = easeOut(clamp(1 - d * 1.5)); set(spanel, 'transform', LITE ? `translateY(${((1 - t) * 60).toFixed(1)}px) scale(${(.85 + t * .15).toFixed(3)})` : t <= 0 ? 'translateZ(-1400px) rotateX(18deg)' : `translateZ(${(-(1 - t) * 1400).toFixed(1)}px) rotateX(${((1 - t) * 18).toFixed(2)}deg)`); set(spanel, 'opacity', t.toFixed(3)); } else { set(spanel, 'transform', ''); set(spanel, 'opacity', '1'); }
  /* projects tunnel */
  if (state.pinOn) {
    const p = clamp(-(L.proj.top - sy) / (L.proj.h - vh));
    cws.forEach((c, i) => {
      const R0 = rest[i], step = Math.min(.035, .3 / Math.max(1, cws.length - 1)); let t = clamp((p - .04 - i * step) / .62); t = easeIO(t); const u = 1 - t;
      const ax = R0.dx, ay = R0.dy, az = -2600;
      const x = u * u * ax + 2 * u * t * (R0.bx * .9) + 0, y = u * u * ay + 2 * u * t * R0.by, z = u * u * az + 2 * u * t * R0.bz, ry = 2 * u * t * R0.ry, rx = 2 * u * t * R0.rx;
      set(c, 'transform', t >= 1 ? '' : `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`); set(c, 'opacity', clamp(t * 5).toFixed(3)); set(c, 'pointerEvents', t >= 1 ? '' : 'none');
    });
  } else if (!reduce) { cws.forEach((c, i) => { const t = easeOut(enterT(L.cws[i], 1.05, .7)); set(c, 'transform', t >= 1 ? '' : LITE ? `translateY(${((1 - t) * 70).toFixed(1)}px) scale(${(.88 + t * .12).toFixed(3)})` : `translateZ(${(-(1 - t) * 900).toFixed(1)}px) rotateY(${((1 - t) * (i % 2 ? -28 : 28)).toFixed(2)}deg)`); set(c, 'opacity', clamp(t * 1.4).toFixed(3)); }); }
  /* services: rows flip down */
  if (!reduce) {
    svcs.forEach((s, i) => { const t = easeOut(enterT(L.svcs[i], 1, .72)); set(s, 'transform', t >= 1 ? '' : LITE ? `translateY(${((1 - t) * 50).toFixed(1)}px) scaleY(${(.6 + t * .4).toFixed(3)})` : `rotateX(${((1 - t) * 75).toFixed(2)}deg) translateY(${((1 - t) * 50).toFixed(1)}px)`); set(s, 'opacity', t.toFixed(3)); });
    /* skills: fly in from camera */
    sks.forEach((s, i) => { const t = easeOut(enterT(L.sks[i], 1.02, .68)); set(s, 'transform', t >= 1 ? '' : LITE ? `translateX(${((1 - t) * (i % 2 ? 60 : -60)).toFixed(1)}px) scale(${(1 + (1 - t) * .15).toFixed(3)})` : `translateZ(${((1 - t) * 520).toFixed(1)}px) rotateX(${(-(1 - t) * 38).toFixed(2)}deg) translateX(${((1 - t) * (i % 2 ? 60 : -60)).toFixed(1)}px)`); set(s, 'opacity', t.toFixed(3)); });
  }
  /* nav state + scrollspy */
  nav.classList.toggle('scrolled', sy > 40);
  document.body.classList.toggle('past-hero', hp >= 1);
  let cur = ''; SPY.forEach((id, i) => { if (L.spy[i] - sy < vh * .45) cur = id; });
  links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + cur));
}
