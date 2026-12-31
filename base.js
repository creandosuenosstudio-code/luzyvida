const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const paras = s => esc(s).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
const okUrl = u => /^https:\/\//.test(u || '') ? esc(u) : '#';
const API = window.API_URL || '';
const session = { get() { try { return localStorage.getItem('lyv') || ''; } catch { return this.t || ''; } }, set(t) { this.t = t; try { t ? localStorage.setItem('lyv', t) : localStorage.removeItem('lyv'); } catch {} } };
async function call(name, body = {}) {
  if (window.DEMO) return window.DEMO(name, body);
  let r; try { r = await fetch(API + '/' + name, { method: 'POST', headers: { 'content-type': 'application/json', ...(session.get() && name !== 'testanon' ? { authorization: 'Bearer ' + session.get() } : {}) }, body: JSON.stringify(body) }); } catch { throw new Error('No hay conexión. Revisa tu internet e intenta de nuevo.'); }
  const o = await r.json().catch(() => ({})); if (r.status === 401 && window.mountApp) { session.set(''); location.href = './'; } if (!r.ok) throw new Error(o.error || 'Algo falló. Intenta de nuevo.'); return o;
}
let toastT; function toast(m, bad) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = m; t.className = 'on' + (bad ? ' bad' : ''); clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, 4200); }
async function busy(btn, fn) { if (btn?.disabled) return; if (btn) btn.disabled = true; try { return await fn(); } catch (e) { toast(e.message, 1); } finally { if (btn) btn.disabled = false; } }
