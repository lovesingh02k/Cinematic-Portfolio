import { $, $$, clamp, easeOut, easeIO, reduce, mulberry } from './utils.js';
import { state } from './state.js';

/* ---------- scroll-scrubbed scenes ---------- */
let hglow, hero, hframe, portrait, hcopy, spanel, proj, pinEl, cws, svcs, sks, nav, links, arsenal;
let rest = [];

export function initScrollScenes() {
  hglow = $('.hglow'); hero = $('.hero'); hframe = $('#hframe'); portrait = $('#portrait'); hcopy = $('.hcopy'); spanel = $('#spanel');
  proj = $('#projects'); pinEl = $('#projPin'); cws = $$('.cw');
  svcs = $$('.svc'); sks = $$('.sk'); nav = $('#nav'); links = $$('.links a'); arsenal = $('#arsenal');
}

export function layoutProjects() {
  pinEl.classList.remove('stick'); proj.style.height = ''; cws.forEach(c => c.style.transform = '');
  pinEl.classList.add('stick'); state.pinOn = !reduce && innerWidth >= 900 && pinEl.scrollHeight <= innerHeight + 4; pinEl.classList.remove('stick');
  if (state.pinOn) { proj.style.height = (innerHeight * 3) + "px"; pinEl.classList.add('stick'); }
  const g = $('#grid').getBoundingClientRect(), gx = g.left + g.width / 2, gy = g.top + g.height / 2, rr = mulberry(9);
  rest = cws.map((c, i) => { const r = c.getBoundingClientRect(), dx = gx - (r.left + r.width / 2), dy = gy - (r.top + r.height / 2); const ang = Math.atan2(-dy || (rr() - .5), -dx || (rr() - .5)); const sp = innerWidth * (.32 + rr() * .18); return { dx, dy, bx: Math.cos(ang) * sp, by: Math.sin(ang) * sp * .7, bz: 250 + rr() * 350, ry: (dx > 0 ? 1 : -1) * (20 + rr() * 25), rx: (rr() - .5) * 30 }; });
}

const enterT = (el, a = 1, b = .6) => { const r = el.getBoundingClientRect(); return clamp((innerHeight * a - r.top) / (innerHeight * (a - b))); };

export function scrub() {
  const vh = innerHeight, { smx, smy } = state;
  /* hero: first ~58% of the scroll = glass shatter (shatter.js / textShatter.js),
     then the empty frame tilts back, zooms and fades (exit) */
  const hp = clamp(scrollY / (hero.offsetHeight - vh));
  state.heroP = hp;
  const xp = reduce ? hp : clamp((hp - .34) / .42); // exit overlaps the tail of the shatter — no empty-frame pause
  if (document.body.classList.contains('loaded')) {
    hframe.style.transform = xp > 0 ? `translateY(${-xp * 14}%) rotateX(${xp * 24}deg) scale(${1 + xp * .12})` : '';
    hframe.style.opacity = xp > 0 ? clamp(1 - xp * 1.5) : "";
    hcopy.style.transform = window.innerWidth > 760 ? `translateY(calc(-46% - ${xp * 80}px))` : `translateY(${-xp * 80}px)`;
    portrait.style.transform = `translateX(${innerWidth > 760 ? 0 : -42}%) translate(${smx * -18}px,${smy * -10 + xp * 60}px)`;
    hglow.style.filter = state.shatterS > 0 ? `opacity(${(1 - clamp((state.shatterS - .2) / .5)).toFixed(3)})` : ''; // key light dies with the photo
  }
  /* stats: fly out of depth */
  const sr = spanel.getBoundingClientRect(), d = (sr.top + sr.height / 2 - vh / 2) / vh;
  if (d > 0) { const t = easeOut(clamp(1 - d * 1.5)); spanel.style.transform = `translateZ(${-(1 - t) * 1400}px) rotateX(${(1 - t) * 18}deg)`; spanel.style.opacity = t; } else { spanel.style.transform = ''; spanel.style.opacity = 1; }
  /* projects tunnel */
  if (state.pinOn) {
    const r = proj.getBoundingClientRect(), p = clamp(-r.top / (proj.offsetHeight - vh));
    cws.forEach((c, i) => {
      const R0 = rest[i], step = Math.min(.035, .3 / Math.max(1, cws.length - 1)); let t = clamp((p - .04 - i * step) / .62); t = easeIO(t); const u = 1 - t;
      const ax = R0.dx, ay = R0.dy, az = -2600;
      const x = u * u * ax + 2 * u * t * (R0.bx * .9) + 0, y = u * u * ay + 2 * u * t * R0.by, z = u * u * az + 2 * u * t * R0.bz, ry = 2 * u * t * R0.ry, rx = 2 * u * t * R0.rx;
      c.style.transform = t >= 1 ? '' : `translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) rotateX(${rx}deg)`; c.style.opacity = clamp(t * 5); c.style.pointerEvents = t >= 1 ? '' : 'none';
    });
  } else if (!reduce) { cws.forEach((c, i) => { const t = easeOut(enterT(c, 1.05, .7)); c.style.transform = t >= 1 ? '' : `translateZ(${-(1 - t) * 900}px) rotateY(${(1 - t) * (i % 2 ? -28 : 28)}deg)`; c.style.opacity = clamp(t * 1.4); }); }
  /* services: rows flip down */
  if (!reduce) {
    svcs.forEach((s, i) => { const t = easeOut(enterT(s, 1, .72)); s.style.transform = t >= 1 ? '' : `rotateX(${(1 - t) * 75}deg) translateY(${(1 - t) * 50}px)`; s.style.opacity = t; });
    /* skills: fly in from camera */
    sks.forEach((s, i) => { const t = easeOut(enterT(s, 1.02, .68)); s.style.transform = t >= 1 ? '' : `translateZ(${(1 - t) * 520}px) rotateX(${-(1 - t) * 38}deg) translateX(${(1 - t) * (i % 2 ? 60 : -60)}px)`; s.style.opacity = t; });
  }
  /* nav state + scrollspy */
  nav.classList.toggle('scrolled', scrollY > 40);
  let cur = ''; ['projects', 'about', 'experience', 'services', 'skills', 'contact'].forEach(id => { const el = document.getElementById(id); if (el.getBoundingClientRect().top < vh * .45) cur = id; });
  if (cur === 'skills' && arsenal.getBoundingClientRect().top < vh * .45) cur = 'skills';
  links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + cur));
}
