import { $, esc } from './utils.js';
import { state } from './state.js';
import { CONFIG } from './config.js';
import { waBase } from './render.js';

/* ---------- contact form ---------- */
export function initContact() {
  const form = $('#form'), F = { name: form.querySelector('[name=name]'), email: form.querySelector('[name=email]'), msg: form.querySelector('[name=msg]') }, send = $('#send'), sendTx = $('#sendTx'), fmsg = $('#fmsg');
  function check() {
    const n = F.name.value.trim(), em = F.email.value.trim(), m = F.msg.value.trim();
    const bad = { fName: n.length < 2, fEmail: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em), fMsg: m.length < 10 };
    Object.entries(bad).forEach(([id, b]) => { const f = document.getElementById(id); f.classList.remove('err'); if (b) { void f.offsetWidth; f.classList.add('err'); } });
    return !Object.values(bad).some(Boolean);
  }
  ['name', 'email', 'msg'].forEach(k => F[k].addEventListener('input', () => F[k].closest('.fld').classList.remove('err')));
  form.addEventListener('submit', async e => {
    e.preventDefault(); fmsg.className = 'fmsg';
    if (!check()) { const f = form.querySelector('.err input,.err textarea'); f && f.focus(); return; }
    send.classList.add('busy'); sendTx.textContent = 'Sending…'; send.disabled = true;
    const data = { name: F.name.value.trim(), email: F.email.value.trim(), message: F.msg.value.trim() };
    let ok = false;
    if (CONFIG.formEndpoint) { try { const r = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }); ok = r.ok; } catch (_) { ok = false; } }
    else await new Promise(r => setTimeout(r, 900));
    send.classList.remove('busy'); send.disabled = false;
    if (CONFIG.formEndpoint && ok) { send.classList.add('ok'); sendTx.textContent = 'Message Sent'; fmsg.textContent = `Thanks, ${data.name}! Your message is in — expect a reply within 24 hours.`; form.reset(); }
    else if (CONFIG.formEndpoint) { sendTx.textContent = 'Send Message'; fmsg.innerHTML = `Couldn't send right now. Reach out on WhatsApp instead:<br><a href="${waBase}?text=${encodeURIComponent(data.message)}" target="_blank" rel="noopener">Open WhatsApp</a>`; }
    else { send.classList.add('ok'); sendTx.textContent = 'Ready to Send'; const t = encodeURIComponent(`Hi, I'm ${data.name} (${data.email}).\n\n${data.message}`); fmsg.innerHTML = `Thanks, ${esc(data.name)}! One last tap — send it straight to my WhatsApp:<br><a href="${waBase}?text=${t}" target="_blank" rel="noopener">Send on WhatsApp</a>`; }
    fmsg.classList.add('show'); state.burst = 1.4; setTimeout(() => { send.classList.remove('ok'); sendTx.textContent = 'Send Message'; }, 4000);
  });
}
