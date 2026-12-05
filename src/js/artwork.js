import { esc, mulberry } from './utils.js';

/* ---------- artwork (stand-ins used when no real photo is set) ---------- */
export function heroSVG(){
  let hair='';const rnd=mulberry(7);
  for(let i=0;i<46;i++){const a=-2.6+ i/45*2.9,r=95+rnd()*40;const x=345+Math.cos(a)*r*1.05,y=215+Math.sin(a)*r*.95;hair+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(16+rnd()*14).toFixed(1)}"/>`}
  for(let i=0;i<22;i++){hair+=`<circle cx="${(300+rnd()*130).toFixed(1)}" cy="${(110+rnd()*110).toFixed(1)}" r="${(18+rnd()*16).toFixed(1)}"/>`}
  return `<svg viewBox="0 0 600 700" preserveAspectRatio="xMidYMax slice" overflow="visible" aria-label="Portrait">
  <defs>
   <radialGradient id="sg"><stop offset="0" stop-color="#fff2c4"/><stop offset=".25" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff4a1c"/><stop offset=".8" stop-color="#d4101a" stop-opacity=".6"/><stop offset="1" stop-color="#d4101a" stop-opacity="0"/></radialGradient>
   <linearGradient id="vg" x1="0" x2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".45" stop-color="#fffbe9"/><stop offset=".8" stop-color="#ffb02e"/><stop offset="1" stop-color="#ff5a1f"/></linearGradient>
   <linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0a0a"/><stop offset=".6" stop-color="#120405"/><stop offset="1" stop-color="#050102"/></linearGradient>
   <filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
   <filter id="bl2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <g class="sun"><circle cx="330" cy="250" r="250" fill="url(#sg)"/></g>
  <circle cx="330" cy="250" r="185" fill="none" stroke="#ffcf7a" stroke-opacity=".35" stroke-width="2"/>
  <g fill="#170506" stroke="#ff5a3a" stroke-opacity=".5" stroke-width="2">${hair}</g>
  <path d="M300 120C270 125 255 150 258 175L246 200C240 212 228 228 222 238C230 246 238 248 242 252C238 258 240 264 243 268C240 274 242 280 247 284C246 292 250 302 258 310C280 322 300 326 318 326C316 345 312 370 305 400C250 430 170 450 100 510L-80 700H780L760 600C640 480 500 430 425 410C410 380 402 350 405 320C430 300 448 262 444 222C440 160 382 115 300 120Z" fill="url(#bd)"/>
  <path d="M258 175L246 200C240 212 228 228 222 238C230 246 238 248 242 252C238 258 240 264 243 268C240 274 242 280 247 284C246 292 250 302 258 310C280 322 300 326 318 326" fill="none" stroke="#ff7a4a" stroke-width="5" filter="url(#bl2)"/>
  <path d="M258 175L246 200C240 212 228 228 222 238C230 246 238 248 242 252C238 258 240 264 243 268C240 274 242 280 247 284C246 292 250 302 258 310" fill="none" stroke="#ffd08a" stroke-width="1.6"/>
  <path d="M120 520C170 450 250 430 305 400" fill="none" stroke="#ff4a2a" stroke-width="3" opacity=".7" filter="url(#bl2)"/>
  <path d="M300 420L330 470L360 430M330 470L325 700" fill="none" stroke="#3a0d0d" stroke-width="3"/>
  <g class="visor"><path d="M208 206Q300 168 418 160L424 192Q306 206 214 242Z" fill="#ff8a2a" filter="url(#bl)" opacity=".95"/>
  <path d="M208 206Q300 168 418 160L424 192Q306 206 214 242Z" fill="url(#vg)"/>
  <path d="M215 214Q300 184 414 172" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/></g>
  
  </svg>`}
export function aboutSVG(){return `<svg viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" aria-label="Portrait photo">
  <defs><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8e8e8"/><stop offset="1" stop-color="#8d8d8d"/></linearGradient></defs>
  <rect width="300" height="360" fill="url(#wl)"/><path d="M0 250H300M60 0V250M240 0V250" stroke="#bdbdbd" stroke-width="2"/>
  <path d="M60 360C64 280 100 248 150 244C200 248 238 280 242 360Z" fill="#1d1d1d"/>
  <path d="M128 250L150 300L172 250" fill="#efefef"/><path d="M150 300L144 360H156Z" fill="#2c2c2c"/>
  <rect x="136" y="200" width="28" height="44" rx="10" fill="#7a7a7a"/>
  <ellipse cx="150" cy="160" rx="40" ry="50" fill="#9a9a9a"/>
  <path d="M108 150C104 104 132 92 152 94C182 94 198 116 192 150C186 128 170 118 150 120C130 122 116 132 108 150Z" fill="#141414"/>
  <rect x="116" y="150" width="30" height="16" rx="5" fill="none" stroke="#111" stroke-width="4"/><rect x="154" y="150" width="30" height="16" rx="5" fill="none" stroke="#111" stroke-width="4"/><path d="M146 156h8" stroke="#111" stroke-width="3"/>
  <path d="M138 190Q150 196 162 190" stroke="#555" stroke-width="3" fill="none"/></svg>`}
export const media=p=>p.video?`<video src="${esc(p.video)}" muted loop playsinline autoplay preload="none" ${p.thumb?`poster="${esc(p.thumb)}"`:""}></video>`:p.thumb?`<img src="${esc(p.thumb)}" alt="${esc(p.t)} screenshot" width="1280" height="720" loading="lazy" decoding="async">`:"";
