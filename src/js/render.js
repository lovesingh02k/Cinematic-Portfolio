import { $, $$, esc } from './utils.js';
import { CONFIG } from './config.js';
import { heroSVG, aboutSVG, media } from './artwork.js';

export const waBase = 'https://wa.me/' + CONFIG.whatsapp.replace(/\D/g, '');

/* ---------- render content ---------- */
export function renderContent() {
  $('#pin').innerHTML = CONFIG.heroImage ? `<img src="${esc(CONFIG.heroImage)}" alt="${esc(CONFIG.name)}" fetchpriority="high" decoding="async">` : heroSVG();
  $('#aboutPh').innerHTML = CONFIG.aboutImage ? `<img src="${esc(CONFIG.aboutImage)}" alt="${esc(CONFIG.name)}" loading="lazy" decoding="async">` : aboutSVG();
  $('#spanel').innerHTML = CONFIG.stats.map((s, i) => `<div class="scell"><div class="snum"><span data-n="${s.n}">0</span><sup>${esc(s.s)}</sup></div><div class="slab">${esc(s.l)}</div></div>`).join('');
  $('#grid').innerHTML = CONFIG.projects.map((p, i) => `<div class="cw"><button class="card" data-i="${i}" aria-label="Open ${esc(p.t)}"><div class="thumb">${media(p)}</div><div class="meta"><div><small>${esc(p.c)}</small><b>${esc(p.t)}</b></div><span class="play"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg></span></div></button></div>`).join('');
  $('#badges').innerHTML = CONFIG.badges.map((b, i) => `<span class="badge" style="--i:${i}">${esc(b)}</span>`).join('');
  $('#svcList').innerHTML = CONFIG.services.map((s, i) => `<div class="svc glass"><button class="svc-h" aria-expanded="false"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="sname">${esc(s.n)}${s.pop ? '<br><span class="pop">MOST POPULAR</span>' : ''}</span><span class="price"><small>${esc(s.l)}</small><span>${esc(s.p)}</span></span><span class="plus"><svg width="12" height="12" viewBox="0 0 24 24" stroke="#fff" stroke-width="3"><path d="M12 4v16M4 12h16"/></svg></span></button><div class="svc-b"><div><div class="svc-in"><p>${esc(s.d)}</p><ul>${s.f.map(f => `<li>${esc(f)}</li>`).join('')}</ul><a class="btn red book" href="#contact" data-book="${esc(s.n)}">Book This Service</a></div></div></div></div>`).join('');
  $('#skillGrid').innerHTML = CONFIG.skills.map(s => `<div class="sk glass" style="--w:${s.w}%"><div><b>${esc(s.n)}</b><small>${esc(s.s)}</small></div><span class="lvl ${s.hot ? 'master' : ''}">${esc(s.l)}</span></div>`).join('');
  $('#timeline').innerHTML = CONFIG.experience.map((x, i) => `<article class="tl-item sh" style="--i:${i}"><span class="tl-dot${x.now ? ' now' : ''}"></span><div class="tl-card glass"><div class="tl-top"><span class="tl-ic">${x.edu ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>'}</span><div><h3>${esc(x.role)}</h3><p class="tl-org">${esc(x.org)}</p></div><span class="tl-date">${x.now ? '<i></i>' : ''}${esc(x.date)}</span></div><ul>${x.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></article>`).join('');
  $('#certs').innerHTML = CONFIG.certs.map((c, i) => `<div class="cert glass" style="--i:${i}"><b>${esc(c.t)}</b><small>${esc(c.o)}</small></div>`).join('');
  const ico = { mail: '<path d="M3 5h18v14H3z"/><path d="M3 6l9 7 9-7"/>', gh: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>', li: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>', pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>' };
  const cl = [['mail', 'Email', CONFIG.email, 'mailto:' + CONFIG.email], ['gh', 'GitHub', CONFIG.github.replace(/^https?:\/\//, ''), CONFIG.github], ['li', 'LinkedIn', CONFIG.linkedin.replace(/^https?:\/\//, ''), CONFIG.linkedin], ['pin', 'Location', CONFIG.location, '']];
  $('#clinks').innerHTML = cl.map(([k, l, v, h]) => `<${h ? `a href="${esc(h)}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}` : 'div'} class="cl glass"><span class="cl-ic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ico[k]}</svg></span><span><small>${l}</small><b>${esc(v)}</b></span></${h ? 'a' : 'div'}>`).join('');
  $('#tools').innerHTML = CONFIG.tools.map(([a, n], i) => `<div class="tool glass" style="--i:${i}"><div class="ic">${esc(a)}</div><span>${esc(n)}</span></div>`).join('');
  $('#drive').href = CONFIG.driveUrl; $('#lbDrive').href = CONFIG.driveUrl;
  $('#waNum').textContent = CONFIG.whatsapp;
  $('#waLink').href = waBase;

  /* split headings into chars */
  $$('.title').forEach(h => {
    let i = 0;
    const walk = n => {
      [...n.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          [...c.textContent].forEach(ch => { if (ch === ' ') { f.append(' '); return; } const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = ch; f.append(s); });
          c.replaceWith(f);
        } else if (c.nodeName !== 'BR') {
          if (c.classList.contains('dot')) { c.classList.add('ch'); c.style.setProperty('--i', i++); } else walk(c);
        }
      });
    };
    walk(h);
  });
  // hero name: spaces become &nbsp; so the gap survives inside inline-block spans
  const hn = $('#hname');
  hn.innerHTML = [...hn.textContent].map((c, i) => `<span class="ch" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
}
