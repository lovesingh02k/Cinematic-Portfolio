import { clamp, reduce, mulberry } from './utils.js';
import { state } from './state.js';

/* =====================================================================
   Glass-shatter portrait.
   The photo is drawn on a canvas and cut into radial glass shards around
   an impact point (the face). Progress s: 0 = whole image, 1 = shattered.
     0    → .16  hairline cracks race out from the impact (+ white flash)
     .12  → 1    shards break loose in a wave, spin, fall with gravity,
                 glass dust sprays out
   Drivers:
   - intro : shards fly in and assemble when the loader opens
   - scroll: the hero breaks apart over a long scroll distance
   - click : tap the portrait to smash it, it re-assembles itself
   The scroll/click progress is published on `state.shatterS` (+ impact
   point) so the hero text can shatter in sync (see textShatter.js).
   ===================================================================== */
const easeOut3 = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t * t * (3 - 2 * t);
const CRACK = .16, SEP0 = .12, SPREAD = .5;

export function initShatter(host, { focus = { x: .5, y: .38 } } = {}) {
  const img = host.querySelector('img');
  if (!img) return { start() {}, tick() {} };

  const cv = document.createElement('canvas');
  cv.className = 'shatter';
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', img.alt || 'Portrait');
  const ctx = cv.getContext('2d');
  const off = document.createElement('canvas'), octx = off.getContext('2d');

  let ready = false, bw = 0, bh = 0, dpr = 1, cover = null;
  let mL = 0, mT = 0, CW = 0, CH = 0; // canvas overhang around the photo box (shards can fly outside it)
  let shards = [], dust = [], maxR = 1, impact = { x: 0, y: 0 };
  let introS = reduce ? 0 : 1, clickS = 0, lastS = -1, dirty = true;
  const anims = []; let seed = 3;

  const home = () => ({ x: cover.x + focus.x * cover.w, y: cover.y + focus.y * cover.h });

  function layout() {
    bw = host.clientWidth; bh = host.clientHeight;
    if (!bw || !bh || !img.naturalWidth) return;
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    // overhang = distance from the photo box to the edges of the hero art frame (+ slack),
    // so flying shards can travel across the whole frame without being cut off
    const art = host.closest('.hart') || host.parentElement, hr = host.getBoundingClientRect(), ar = art.getBoundingClientRect();
    const k = hr.width / bw || 1; // undo intro scale on the photo
    mL = Math.max(bw * .3, (hr.left - ar.left) / k + 80); mT = Math.max(bh * .1, (hr.top - ar.top) / k + 80);
    const mR = Math.max(bw * .2, (ar.right - hr.right) / k + 80), mB = 40;
    CW = bw + mL + mR; CH = bh + mT + mB;
    Object.assign(cv.style, { left: -mL + 'px', top: -mT + 'px', width: CW + 'px', height: CH + 'px' });
    cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
    off.width = Math.round(bw * dpr); off.height = Math.round(bh * dpr);
    // object-fit: cover; object-position: center bottom
    const iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(bw / iw, bh / ih);
    cover = { w: iw * s, h: ih * s, x: (bw - iw * s) / 2, y: bh - ih * s };
    octx.setTransform(dpr, 0, 0, dpr, 0, 0); octx.clearRect(0, 0, bw, bh);
    octx.filter = 'contrast(1.18) brightness(1.04)';
    octx.drawImage(img, cover.x, cover.y, cover.w, cover.h);
    octx.filter = 'none';
    // bake the soft edge fades into the pixels, so every shard carries them
    octx.globalCompositeOperation = 'destination-in';
    let g = octx.createLinearGradient(0, 0, 0, bh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, '#000'); g.addColorStop(1, '#000');
    octx.fillStyle = g; octx.fillRect(0, 0, bw, bh);
    g = octx.createLinearGradient(0, 0, bw, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.14, '#000'); g.addColorStop(.74, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = g; octx.fillRect(0, 0, bw, bh);
    octx.globalCompositeOperation = 'source-over';
    build(home());
  }

  /* radial crack pattern: spokes x rings around the impact point */
  function build(at) {
    impact = at; const R = mulberry(seed++);
    maxR = Math.hypot(Math.max(at.x, bw - at.x), Math.max(at.y, bh - at.y));
    const K = innerWidth < 760 ? 14 : 20;
    const rings = [.03, .07, .12, .18, .25, .33, .42, .53, .66, .82, 1.05].map(r => r * maxR);
    const base = R() * Math.PI * 2;
    const pts = rings.map((r, j) => Array.from({ length: K }, (_, k) => {
      const a = base + (k + (R() - .5) * .6) / K * Math.PI * 2, rr = r * (1 + (R() - .5) * (j ? .26 : .5));
      return { x: at.x + Math.cos(a) * rr, y: at.y + Math.sin(a) * rr };
    }));
    const tris = [];
    for (let k = 0; k < K; k++) tris.push([at, pts[0][k], pts[0][(k + 1) % K]]);
    for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < K; k++) {
      const a = pts[j][k], b = pts[j][(k + 1) % K], c = pts[j + 1][(k + 1) % K], d = pts[j + 1][k];
      if (R() < .5) tris.push([a, b, c], [a, c, d]); else tris.push([a, b, d], [b, c, d]);
    }
    const big = Math.max(bw, bh);
    shards = [];
    for (const t of tris) {
      const minX = Math.min(t[0].x, t[1].x, t[2].x), maxX = Math.max(t[0].x, t[1].x, t[2].x);
      const minY = Math.min(t[0].y, t[1].y, t[2].y), maxY = Math.max(t[0].y, t[1].y, t[2].y);
      if (maxX < 0 || maxY < 0 || minX > bw || minY > bh) continue; // fully outside the photo
      const cx = (t[0].x + t[1].x + t[2].x) / 3, cy = (t[0].y + t[1].y + t[2].y) / 3;
      const dist = Math.hypot(cx - at.x, cy - at.y), n = dist || 1;
      let dx = (cx - at.x) / n + (R() - .5) * .7, dy = (cy - at.y) / n + (R() - .5) * .7 - .15;
      const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      // how visible the photo is at this shard (matches the baked edge fades) — hides "ghost glass" in faded areas
      const ccx = clamp((minX + maxX) / 2, 0, bw), ccy = clamp((minY + maxY) / 2, 0, bh);
      const vis = clamp(ccy / (.3 * bh)) * clamp(ccx / (.14 * bw)) * clamp((bw - ccx) / (.26 * bw));
      if (vis < .04) continue;
      shards.push({
        t, cx, cy, vis,
        bx: Math.max(0, Math.floor(minX)), by: Math.max(0, Math.floor(minY)),
        bx2: Math.min(bw, Math.ceil(maxX)), by2: Math.min(bh, Math.ceil(maxY)),
        dx, dy, fly: (.3 + R() * .8) * big, grav: (.25 + R() * .4) * bh,
        rot: (R() - .5) * 4, flip: (1.5 + R() * 3.5) * (R() < .5 ? -1 : 1),
        grow: R() < .3 ? .5 + R() * .9 : R() * .35 - .15, // some come at the camera, some fall away
        delay: clamp(dist / maxR) * SPREAD * .9 + R() * .08,
      });
    }
    shards.sort((a, b) => a.delay - b.delay);
    // glass dust — tiny bright specks sprayed from the crack zone
    dust = Array.from({ length: innerWidth < 760 ? 70 : 150 }, () => {
      const a = R() * Math.PI * 2, r = Math.pow(R(), 1.6) * maxR * .7;
      const x = at.x + Math.cos(a) * r, y = at.y + Math.sin(a) * r;
      return { x, y, dx: Math.cos(a) + (R() - .5) * .6, dy: Math.sin(a) + (R() - .5) * .6 - .3, fly: (.25 + R() * 1.1) * big,
        grav: (.2 + R() * .5) * bh, sz: 1.2 + R() * 3.6, rot: R() * 6, spin: (R() - .5) * 14, delay: clamp(r / maxR) * SPREAD * .8 + R() * .1 };
    });
    dirty = true;
  }

  const tri = (c, t) => { c.beginPath(); c.moveTo(t[0].x, t[0].y); c.lineTo(t[1].x, t[1].y); c.lineTo(t[2].x, t[2].y); c.closePath(); };

  function draw(s) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, mL * dpr, mT * dpr); // draw in photo-box coordinates
    const crack = clamp(s / CRACK), sep = clamp((s - SEP0) / (1 - SEP0));

    if (sep <= 0) {
      ctx.drawImage(off, 0, 0, bw, bh);
      if (crack > 0) { // hairline cracks spreading from the impact — only where the photo is visible
        ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(255,255,255,${.8 * crack})`; ctx.shadowColor = 'rgba(255,255,255,.95)'; ctx.shadowBlur = 7;
        const lim = easeInOut(crack) * maxR * 1.05;
        for (const sh of shards) if (Math.hypot(sh.cx - impact.x, sh.cy - impact.y) < lim) { tri(ctx, sh.t); ctx.stroke(); }
        ctx.restore();
      }
    } else {
      for (const sh of shards) {
        const lt = clamp((sep - sh.delay) / (1 - SPREAD));
        const a = (1 - Math.pow(lt, 1.7)) * sh.vis;
        if (a <= .01) continue;
        const e = easeOut3(lt), sc = Math.max(.2, 1 + sh.grow * e), fx = Math.cos(sh.flip * e);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(sh.cx + sh.dx * sh.fly * e, sh.cy + sh.dy * sh.fly * e + lt * lt * sh.grav);
        ctx.rotate(sh.rot * e);
        ctx.scale(sc * (Math.abs(fx) < .06 ? .06 * Math.sign(fx || 1) : fx), sc);
        ctx.translate(-sh.cx, -sh.cy);
        tri(ctx, sh.t); ctx.clip();
        ctx.beginPath(); ctx.rect(0, 0, bw, bh); ctx.clip(); // shard = triangle ∩ photo
        tri(ctx, sh.t);
        const w = sh.bx2 - sh.bx, h = sh.by2 - sh.by;
        if (w > 0 && h > 0) ctx.drawImage(off, sh.bx * dpr, sh.by * dpr, w * dpr, h * dpr, sh.bx, sh.by, w, h);
        const glint = Math.abs(Math.sin(sh.flip * e)); // glass sheen as the shard turns
        if (lt > 0) { ctx.fillStyle = `rgba(255,255,255,${.3 * glint})`; ctx.fill(); }
        ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(255,255,255,${lt > 0 ? .5 + .45 * glint : .75})`; ctx.stroke();
        ctx.restore();
      }
      // dust
      ctx.save(); ctx.fillStyle = '#fff';
      for (const d of dust) {
        const lt = clamp((sep - d.delay) / (1 - SPREAD)); if (lt <= 0 || lt >= 1) continue;
        const e = easeOut3(lt), x = d.x + d.dx * d.fly * e, y = d.y + d.dy * d.fly * e + lt * lt * d.grav, r = d.rot + d.spin * e, z = d.sz;
        ctx.globalAlpha = (1 - lt) * .9;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(r) * z, y + Math.sin(r) * z); ctx.lineTo(x + Math.cos(r + 2.3) * z * .7, y + Math.sin(r + 2.3) * z * .7); ctx.lineTo(x + Math.cos(r + 4) * z * .5, y + Math.sin(r + 4) * z * .5); ctx.fill();
      }
      ctx.restore();
    }
    // impact flash
    const f = Math.sin(Math.PI * clamp(s / .24));
    if (f > .01) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(impact.x, impact.y, 0, impact.x, impact.y, maxR * .55);
      g.addColorStop(0, `rgba(255,255,255,${.6 * f})`); g.addColorStop(.25, `rgba(255,220,200,${.25 * f})`); g.addColorStop(1, 'rgba(255,200,180,0)');
      ctx.fillStyle = g; ctx.fillRect(impact.x - maxR, impact.y - maxR, maxR * 2, maxR * 2);
      ctx.restore();
    }
  }

  function animate(from, to, dur, set, delay = 0, ease = easeInOut) {
    return new Promise(res => anims.push({ t0: performance.now() + delay, from, to, dur, set, ease, res }));
  }

  /* click / tap the photo: smash from that point, then re-assemble */
  let busy = false;
  const boxPoint = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * CW - mL, y: (e.clientY - r.top) / r.height * CH - mT }; };
  const inPhoto = p => p.x > bw * .12 && p.x < bw * .8 && p.y > bh * .12 && p.y < bh;
  cv.addEventListener('pointermove', e => { cv.style.cursor = ready && !busy && inPhoto(boxPoint(e)) ? 'pointer' : ''; }, { passive: true });
  cv.addEventListener('click', async e => {
    if (reduce || busy || !ready || state.heroP > .02) return;
    const p = boxPoint(e); if (!inPhoto(p)) return;
    busy = true; cv.style.cursor = '';
    build(p);
    await animate(0, SEP0, 520, v => clickS = v, 0, t => t);            // cracks race out
    await animate(SEP0, 1, 2000, v => clickS = v, 160, t => 1 - Math.pow(1 - t, 2)); // glass bursts
    await animate(1, 0, 2200, v => clickS = v, 600);                     // re-assemble
    build(home());
    busy = false;
  });

  function mount() {
    host.replaceChildren(cv);
    ready = true; layout();
    new ResizeObserver(() => { layout(); dirty = true; }).observe(host);
  }
  if (img.complete && img.naturalWidth) mount(); else img.addEventListener('load', mount, { once: true });

  return {
    /* called when the loader splits open: shards fly in and assemble */
    start() { if (!reduce) animate(1, 0, 2600, v => introS = v, 250); },
    /* called every frame from the main loop */
    tick(now) {
      for (let i = anims.length - 1; i >= 0; i--) {
        const a = anims[i]; if (now < a.t0) continue;
        const k = clamp((now - a.t0) / a.dur);
        a.set(a.from + (a.to - a.from) * a.ease(k));
        if (k >= 1) { anims.splice(i, 1); a.res(); }
      }
      if (!ready || !cover) return;
      const scrollS = reduce ? 0 : clamp((state.heroP - .03) / .5);
      const syncS = Math.max(clickS, scrollS);
      // publish for the text shatter: progress + impact point in viewport px
      state.shatterS = syncS;
      if (syncS > 0 && state.heroP < 1) { const r = host.getBoundingClientRect(); state.impactX = r.left + impact.x * r.width / bw; state.impactY = r.top + impact.y * r.height / bh; }
      const s = Math.max(introS, syncS);
      if (dirty || Math.abs(s - lastS) > .0004) { draw(s); lastS = s; dirty = false; }
    },
  };
}
