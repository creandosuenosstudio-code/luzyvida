// Portadores de Luz y Vida — servidor. Node 22 o superior, sin dependencias.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data'), PUB = path.join(__dirname, 'public'), PORT = +process.env.PORT || 3000;
const SELF = (process.env.SELF_URL || 'http://localhost:' + PORT).replace(/\/$/, ''), SECURE = SELF.startsWith('https');
const ADMINS = (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
const MAIL_API = process.env.MAIL_API || 'https://api.brevo.com/v3/smtp/email';
fs.mkdirSync(path.join(DATA, 'files'), { recursive: true });
const db = new DatabaseSync(path.join(DATA, 'portadores.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS members(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, role TEXT DEFAULT 'member', created INTEGER, verified INTEGER, seen INTEGER, consent INTEGER, mail INTEGER DEFAULT 1, blocked INTEGER DEFAULT 0, src TEXT DEFAULT '', welcomed INTEGER);
CREATE TABLE IF NOT EXISTS codes(email TEXT PRIMARY KEY, hash TEXT, exp INTEGER, tries INTEGER);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, member INTEGER REFERENCES members(id) ON DELETE CASCADE, exp INTEGER);
CREATE TABLE IF NOT EXISTS lessons(id INTEGER PRIMARY KEY, area TEXT, title TEXT, body TEXT, ref TEXT, challenge TEXT, video TEXT, pos INTEGER);
CREATE TABLE IF NOT EXISTS progress(member INTEGER REFERENCES members(id) ON DELETE CASCADE, lesson INTEGER REFERENCES lessons(id) ON DELETE CASCADE, at INTEGER, PRIMARY KEY(member,lesson));
CREATE TABLE IF NOT EXISTS gifts(id INTEGER PRIMARY KEY, title TEXT, body TEXT, url TEXT, file TEXT, fname TEXT, pos INTEGER);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, member INTEGER REFERENCES members(id) ON DELETE CASCADE, kind TEXT, anon INTEGER, body TEXT, status TEXT, at INTEGER);
CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY, post INTEGER REFERENCES posts(id) ON DELETE CASCADE, member INTEGER REFERENCES members(id) ON DELETE CASCADE, body TEXT, status TEXT DEFAULT 'ok', at INTEGER);
CREATE TABLE IF NOT EXISTS reacts(post INTEGER REFERENCES posts(id) ON DELETE CASCADE, member INTEGER REFERENCES members(id) ON DELETE CASCADE, PRIMARY KEY(post,member));
CREATE TABLE IF NOT EXISTS reports(type TEXT, target INTEGER, member INTEGER REFERENCES members(id) ON DELETE CASCADE, at INTEGER, PRIMARY KEY(type,target,member));
CREATE TABLE IF NOT EXISTS media(id INTEGER PRIMARY KEY, title TEXT, body TEXT, url TEXT, pos INTEGER);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, title TEXT, date TEXT, time TEXT, place TEXT, body TEXT, url TEXT);
CREATE TABLE IF NOT EXISTS camps(id INTEGER PRIMARY KEY, subject TEXT, body TEXT, btn TEXT, url TEXT, aud TEXT, status TEXT, note TEXT DEFAULT '', at INTEGER);
CREATE TABLE IF NOT EXISTS sends(camp INTEGER REFERENCES camps(id) ON DELETE CASCADE, member INTEGER REFERENCES members(id) ON DELETE CASCADE, st TEXT, at INTEGER, PRIMARY KEY(camp,member));`);
const one = (q, ...a) => db.prepare(q).get(...a), all = (q, ...a) => db.prepare(q).all(...a), run = (q, ...a) => db.prepare(q).run(...a);
const get = k => one('SELECT v FROM settings WHERE k=?', k)?.v ?? '', set = (k, v) => run('INSERT INTO settings VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, String(v));
const sha = s => crypto.createHash('sha256').update(s).digest('hex'), now = () => Date.now(), DAY = 864e5;
if (!get('secret')) {
  set('secret', crypto.randomBytes(32).toString('hex'));
  for (const [k, v] of Object.entries({ whatsapp: 'https://chat.whatsapp.com/JrhT009rrjaJWRWdSAFcEL', video: 'https://vimeo.com/1220939175', review: '1', daily: '200', mailName: 'Luz y Vida Music', mailFrom: '', contact: ADMINS[0] || '' })) set(k, v);
  for (const l of require('./lecciones.js')) run('INSERT INTO lessons(area,title,body,ref,challenge,video,pos) VALUES(?,?,?,?,?,?,?)', l.area, l.title, l.body, l.ref, l.challenge, l.video, l.pos);
  [['Guía completa para ser un cristiano integral', 'Los 5 pasos explicados a profundidad, con herramientas prácticas.'], ['Guía de administración financiera bíblica', 'Principios y herramientas para manejar tu dinero con sabiduría.'], ['Plan de alimentación y ejercicio', 'Hábitos simples y sostenibles para cuidar tu cuerpo.']].forEach((g, i) => run('INSERT INTO gifts(title,body,url,pos) VALUES(?,?,?,?)', g[0], g[1], '', i + 1));
}
const mailKey = () => process.env.BREVO_KEY || get('mailKey'), mailReady = () => !!(mailKey() && get('mailFrom'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const isUrl = s => { try { return new URL(s).protocol === 'https:'; } catch { return false; } };
class Bad extends Error { constructor(m, s = 400) { super(m); this.s = s; } }

// ---------- correo
const unsub = m => `${SELF}/baja?m=${m.id}&t=${crypto.createHmac('sha256', get('secret')).update('baja' + m.id).digest('hex')}`;
const okUnsub = (id, t) => { const w = crypto.createHmac('sha256', get('secret')).update('baja' + id).digest(), g = Buffer.from(String(t || ''), 'hex'); return g.length === w.length && crypto.timingSafeEqual(g, w); };
function mailHtml(text, { btn, url, out } = {}) {
  const ps = esc(text).split(/\n{2,}/).map(p => `<p style="margin:0 0 16px">${p.replace(/\n/g, '<br>')}</p>`).join('');
  return `<!doctype html><html lang="es"><body style="margin:0;background:#EEF1EC"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden" cellpadding="0" cellspacing="0"><tr><td style="background:#0B1D21;padding:20px 28px"><img src="${SELF}/img/logo.png" width="44" height="44" alt="Luz y Vida" style="border-radius:10px;display:block"></td></tr><tr><td style="padding:28px;font:16px/1.6 Arial,sans-serif;color:#14211F">${ps}${btn && url ? `<p style="margin:24px 0 8px"><a href="${esc(url)}" style="background:#F4FF3D;color:#0A0A0A;font-weight:bold;text-decoration:none;padding:14px 24px;border-radius:99px;display:inline-block">${esc(btn)}</a></p>` : ''}</td></tr>${out ? `<tr><td style="padding:0 28px 24px;font:13px/1.5 Arial,sans-serif;color:#5C6B68">Recibes este correo porque eres Portador de Luz y Vida. <a href="${esc(out)}" style="color:#5C6B68">No quiero recibir más correos</a></td></tr>` : ''}</table></td></tr></table></body></html>`;
}
async function mail(to, subject, html, out) {
  if (!mailReady()) throw new Error('El correo no está conectado');
  const r = await fetch(MAIL_API, { method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'api-key': mailKey(), 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ sender: { name: get('mailName') || 'Luz y Vida Music', email: get('mailFrom') }, to: [{ email: to }], subject, htmlContent: html, ...(out ? { headers: { 'List-Unsubscribe': `<${out}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}) }) });
  if (!r.ok) { let m = ''; try { m = (await r.json()).message; } catch {} throw new Error('Brevo rechazó el correo: ' + String(m || r.status).slice(0, 160)); }
}
const fill = (t, m) => String(t).replaceAll('{nombre}', m.name.split(' ')[0]);
async function welcome(m) {
  if (m.welcomed || !m.mail) return; run('UPDATE members SET welcomed=? WHERE id=?', now(), m.id);
  try { await mail(m.email, 'Ya eres Portador de Luz y Vida', mailHtml(fill('Hola {nombre}:\n\nQué alegría tenerte aquí. Tus 3 regalos ya te esperan en la plataforma, junto con el primer paso de la ruta.\n\nEntra cuando quieras con este mismo correo.\n\nLuz y Vida Music', m), { btn: 'Entrar a la plataforma', url: SELF + '/app', out: unsub(m) }), unsub(m)); } catch (e) { console.error('bienvenida:', e.message); }
}
const AUD = { todos: '1', sinruta: 'NOT EXISTS(SELECT 1 FROM progress p WHERE p.member=m.id)', enruta: 'EXISTS(SELECT 1 FROM progress p WHERE p.member=m.id)', ausentes: 'm.seen<' };
const audWhere = a => 'm.verified IS NOT NULL AND m.mail=1 AND m.blocked=0 AND ' + (a === 'ausentes' ? 'm.seen<' + (now() - 14 * DAY) : AUD[a] || '0');
const today = () => new Date(now() - 5 * 36e5).toISOString().slice(0, 10), dayStart = () => Date.parse(today() + 'T05:00:00Z');
let busy = false, fails = 0;
async function tick() {
  if (busy || !mailReady()) return; const c = one("SELECT * FROM camps WHERE status='enviando' ORDER BY id LIMIT 1"); if (!c) return;
  if (one("SELECT count(*) n FROM sends WHERE st='ok' AND at>=?", dayStart()).n >= (+get('daily') || 200)) return;
  const s = one("SELECT m.* FROM sends s JOIN members m ON m.id=s.member WHERE s.camp=? AND s.st='pend' ORDER BY m.id LIMIT 1", c.id);
  if (!s) { run("UPDATE camps SET status='enviada' WHERE id=?", c.id); return; }
  busy = true; const mark = st => run('UPDATE sends SET st=?,at=? WHERE camp=? AND member=?', st, now(), c.id, s.id);
  try {
    if (!s.mail || s.blocked || !s.verified) mark('omit');
    else { mark('ok'); const u = unsub(s); await mail(s.email, fill(c.subject, s), mailHtml(fill(c.body, s), { btn: c.btn, url: c.url, out: u }), u); fails = 0; }
  } catch (e) { mark('err'); if (++fails >= 5) { fails = 0; run("UPDATE camps SET status='pausada',note=? WHERE id=?", 'Se pausó porque fallaron 5 correos seguidos. ' + e.message, c.id); } }
  busy = false;
}
setInterval(() => tick().catch(e => { busy = false; console.error(e); }), +process.env.TICK || 700).unref?.();

// ---------- acceso
const hits = new Map();
const limit = (k, max, ms) => { const t = now(), a = (hits.get(k) || []).filter(x => x > t - ms); if (a.length >= max) throw new Bad('Demasiados intentos. Espera unos minutos y vuelve a probar.', 429); a.push(t); hits.set(k, a); };
setInterval(() => { for (const [k, a] of hits) if (a.at(-1) < now() - 36e5) hits.delete(k); run('DELETE FROM sessions WHERE exp<?', now()); run('DELETE FROM codes WHERE exp<?', now()); run('DELETE FROM members WHERE verified IS NULL AND created<?', now() - 30 * DAY); }, 6e5).unref();
const cleanMail = e => { e = String(e || '').trim().toLowerCase(); if (e.length > 200 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(e)) throw new Bad('Revisa tu correo: parece incompleto.'); return e; };
const txt = (v, max, label) => { v = String(v ?? '').trim(); if (label && !v) throw new Bad('Falta ' + label + '.'); if (v.length > max) throw new Bad((label ? 'Es muy largo: ' + label : 'El texto es muy largo') + ' (máximo ' + max + ' letras).'); return v; };
const codeHash = (e, c) => crypto.createHmac('sha256', get('secret')).update(e + ':' + c).digest('hex');
async function sendCode(email) {
  const c = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
  run('INSERT OR REPLACE INTO codes VALUES(?,?,?,0)', email, codeHash(email, c), now() + 15 * 6e4);
  if (!mailReady()) { if (ADMINS.includes(email)) { console.log('Código de administrador para ' + email + ': ' + c); return; } throw new Bad('Todavía no podemos enviar correos. Intenta más tarde.', 503); }
  try { await mail(email, c + ' es tu código de Luz y Vida', mailHtml(`Tu código para entrar es:\n\n${c}\n\nVence en 15 minutos. Si no lo pediste, ignora este correo.`)); }
  catch (e) { console.error('código:', e.message); if (ADMINS.includes(email)) console.log('Código de administrador para ' + email + ': ' + c); throw new Bad('No pudimos enviar el código. Intenta de nuevo en un momento.', 502); }
}
function who(req) {
  const m = /(?:^|; )lyv=([a-f0-9]{64})/.exec(req.headers.cookie || ''); if (!m) return null;
  const s = one('SELECT m.*,s.hash FROM sessions s JOIN members m ON m.id=s.member WHERE s.hash=? AND s.exp>?', sha(m[1]), now());
  if (!s || s.blocked) return null; if (now() - (s.seen || 0) > 36e5) run('UPDATE members SET seen=? WHERE id=?', now(), s.id); return s;
}
const cookie = (v, age) => `lyv=${v}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${SECURE ? '; Secure' : ''}`;

// ---------- API
const PUBLIC = {
  async start(b, x) {
    const email = cleanMail(b.email), name = txt(b.name, 60, 'tu nombre'); if (/[<>]|https?:/i.test(name)) throw new Bad('Escribe solo tu nombre.');
    if (b.accept !== true) throw new Bad('Para registrarte necesitas aceptar la política de datos.');
    limit('ip' + x.ip, 40, 36e5); limit('em' + email, 4, 9e5);
    const m = one('SELECT * FROM members WHERE email=?', email);
    if (!m) run('INSERT INTO members(email,name,role,created,consent,src) VALUES(?,?,?,?,?,?)', email, name, ADMINS.includes(email) ? 'admin' : 'member', now(), now(), txt(b.src, 80));
    else if (!m.verified) run('UPDATE members SET name=?,consent=? WHERE id=?', name, now(), m.id);
    if (!m?.blocked) await sendCode(email); return {};
  },
  async login(b, x) {
    const email = cleanMail(b.email); limit('ip' + x.ip, 40, 36e5); limit('em' + email, 4, 9e5);
    const m = one('SELECT * FROM members WHERE email=?', email); if (m && !m.blocked) await sendCode(email).catch(e => { if (e.s === 503) throw e; }); return {};
  },
  async verify(b, x) {
    const email = cleanMail(b.email), code = String(b.code || '').replace(/\D/g, ''); limit('vf' + x.ip, 80, 36e5);
    const c = one('SELECT * FROM codes WHERE email=?', email); if (!c || c.exp < now() || c.tries >= 5) throw new Bad('Ese código ya venció. Pide uno nuevo.');
    run('UPDATE codes SET tries=tries+1 WHERE email=?', email);
    if (!crypto.timingSafeEqual(Buffer.from(c.hash), Buffer.from(codeHash(email, code)))) throw new Bad('El código no coincide. Revísalo e intenta de nuevo.');
    run('DELETE FROM codes WHERE email=?', email); const m = one('SELECT * FROM members WHERE email=?', email); if (!m || m.blocked) throw new Bad('Esta cuenta no puede entrar.', 403);
    const isNew = !m.verified; run('UPDATE members SET verified=coalesce(verified,?),seen=?,role=? WHERE id=?', now(), now(), ADMINS.includes(email) ? 'admin' : m.role, m.id);
    const t = crypto.randomBytes(32).toString('hex'); run('INSERT INTO sessions VALUES(?,?,?)', sha(t), m.id, now() + 90 * DAY); x.cookie = cookie(t, 90 * 86400);
    if (isNew) welcome(m); return { isNew };
  }
};
const short = n => { const p = n.trim().split(/\s+/); return p[0] + (p[1] ? ' ' + p[1][0].toUpperCase() + '.' : ''); };
const postOut = (p, me) => ({ id: p.id, kind: p.kind, body: p.body, at: p.at, status: p.status, mine: p.member === me.id, name: p.anon ? 'Un Portador' : short(p.name), band: !p.anon && p.role === 'admin', reacts: p.r, comments: p.c, reacted: !!p.me });
const POSTQ = `SELECT p.*,m.name,m.role,(SELECT count(*) FROM reacts WHERE post=p.id) r,(SELECT count(*) FROM comments WHERE post=p.id AND status='ok') c,(SELECT 1 FROM reacts WHERE post=p.id AND member=?) me FROM posts p JOIN members m ON m.id=p.member `;
const seePost = (id, me) => { const p = one('SELECT * FROM posts WHERE id=?', +id || 0); if (!p || (p.status !== 'ok' && me.role !== 'admin')) throw new Bad('Esa publicación ya no está.', 404); return p; };
const giftOut = g => ({ id: g.id, title: g.title, body: g.body, url: g.url, fname: g.fname, has: !!(g.file || g.url) });
const MEMBER = {
  boot(b, x) {
    const me = x.me; return { me: { name: me.name, email: me.email, role: me.role, mail: !!me.mail }, whatsapp: get('whatsapp'), video: get('video'), review: get('review') === '1',
      lessons: all('SELECT * FROM lessons ORDER BY pos,id'), done: all('SELECT lesson FROM progress WHERE member=?', me.id).map(r => r.lesson), gifts: all('SELECT * FROM gifts ORDER BY pos,id').map(giftOut),
      media: all('SELECT * FROM media ORDER BY pos,id DESC'), events: all('SELECT * FROM events WHERE date>=? ORDER BY date,time', me.role === 'admin' ? '0' : today()), today: today(), members: one('SELECT count(*) n FROM members WHERE verified IS NOT NULL').n,
      todo: me.role === 'admin' ? modCount() : 0 };
  },
  done(b, x) { if (!one('SELECT 1 FROM lessons WHERE id=?', +b.id || 0)) throw new Bad('Esa lección ya no está.', 404); b.on ? run('INSERT OR IGNORE INTO progress VALUES(?,?,?)', x.me.id, +b.id, now()) : run('DELETE FROM progress WHERE member=? AND lesson=?', x.me.id, +b.id); return {}; },
  posts(b, x) { const k = ['oracion', 'testimonio', 'charla'].includes(b.kind) ? b.kind : ''; return { posts: all(POSTQ + "WHERE (p.status='ok' OR (p.status='pend' AND p.member=?)) AND (?='' OR p.kind=?) AND p.id<? ORDER BY p.id DESC LIMIT 20", x.me.id, x.me.id, k, k, +b.before || 9e15).map(p => postOut(p, x.me)) }; },
  post(b, x) {
    limit('po' + x.me.id, 8, 36e5); const kind = ['oracion', 'testimonio', 'charla'].includes(b.kind) ? b.kind : 'charla', body = txt(b.body, 1500, 'el mensaje');
    const st = get('review') === '1' && x.me.role !== 'admin' ? 'pend' : 'ok'; run('INSERT INTO posts(member,kind,anon,body,status,at) VALUES(?,?,?,?,?,?)', x.me.id, kind, b.anon ? 1 : 0, body, st, now()); return { status: st };
  },
  delpost(b, x) { run('DELETE FROM posts WHERE id=? AND member=?', +b.id || 0, x.me.id); return {}; },
  react(b, x) { const p = seePost(b.id, x.me); b.on ? run('INSERT OR IGNORE INTO reacts VALUES(?,?)', p.id, x.me.id) : run('DELETE FROM reacts WHERE post=? AND member=?', p.id, x.me.id); return {}; },
  comments(b, x) { const p = seePost(b.id, x.me); return { comments: all("SELECT c.*,m.name,m.role FROM comments c JOIN members m ON m.id=c.member WHERE c.post=? AND c.status='ok' ORDER BY c.id LIMIT 200", p.id).map(c => ({ id: c.id, body: c.body, at: c.at, name: p.anon && c.member === p.member ? 'Un Portador' : short(c.name), band: c.role === 'admin' && !(p.anon && c.member === p.member), mine: c.member === x.me.id })) }; },
  comment(b, x) { limit('co' + x.me.id, 30, 36e5); const p = seePost(b.id, x.me), body = txt(b.body, 600, 'el comentario'); if (x.me.role !== 'admin' && get('review') === '1' && /https?:|www\./i.test(body)) throw new Bad('Los comentarios no pueden llevar enlaces.'); run('INSERT INTO comments(post,member,body,at) VALUES(?,?,?,?)', p.id, x.me.id, body, now()); return {}; },
  delcomment(b, x) { run('DELETE FROM comments WHERE id=? AND member=?', +b.id || 0, x.me.id); return {}; },
  report(b, x) { const t = b.type === 'comment' ? 'comment' : 'post'; if (!one(`SELECT 1 FROM ${t}s WHERE id=?`, +b.id || 0)) throw new Bad('Ya no está.', 404); run('INSERT OR IGNORE INTO reports VALUES(?,?,?,?)', t, +b.id, x.me.id, now()); return {}; },
  profile(b, x) { run('UPDATE members SET name=?,mail=? WHERE id=?', txt(b.name, 60, 'tu nombre'), b.mail ? 1 : 0, x.me.id); return {}; },
  leave(b, x) { if (b.sure !== true) throw new Bad('Confirma primero.'); if (x.me.role === 'admin') throw new Bad('Una cuenta de administrador no se borra desde aquí.'); dropMember(x.me.id); x.cookie = cookie('', 0); return {}; },
  logout(b, x) { run('DELETE FROM sessions WHERE hash=?', x.me.hash); x.cookie = cookie('', 0); return {}; }
};
const dropMember = id => { run('DELETE FROM codes WHERE email=(SELECT email FROM members WHERE id=?)', id); run('DELETE FROM members WHERE id=?', id); };
const modCount = () => one("SELECT (SELECT count(*) FROM posts WHERE status='pend')+(SELECT count(DISTINCT type||target) FROM reports) n").n;
const TABLES = { lessons: { area: 20, title: 120, body: 6000, ref: 80, challenge: 400, video: 300, pos: 'n' }, gifts: { title: 120, body: 400, url: 400, pos: 'n' }, media: { title: 120, body: 300, url: 400, pos: 'n' }, events: { title: 120, date: 10, time: 5, place: 160, body: 600, url: 400 } };
const ADMIN = {
  stats() { const c = q => one(q).n, V = 'FROM members WHERE verified IS NOT NULL'; return { total: c('SELECT count(*) n ' + V), week: c(`SELECT count(*) n ${V} AND verified>${now() - 7 * DAY}`), active: c(`SELECT count(*) n ${V} AND seen>${now() - 7 * DAY}`), mail: c(`SELECT count(*) n ${V} AND mail=1 AND blocked=0`), pending: c('SELECT count(*) n FROM members WHERE verified IS NULL'), started: c('SELECT count(DISTINCT member) n FROM progress'),
    days: Array.from({ length: 14 }, (_, i) => { const a = dayStart() - (13 - i) * DAY; return { d: new Date(a).toISOString().slice(0, 10), n: one('SELECT count(*) n FROM members WHERE verified>=? AND verified<?', a, a + DAY).n }; }) }; },
  members(b) { const q = '%' + String(b.q || '').replace(/[%_]/g, '') + '%'; return { members: all('SELECT m.id,m.name,m.email,m.role,m.created,m.verified,m.seen,m.mail,m.blocked,m.src,(SELECT count(*) FROM progress WHERE member=m.id) done FROM members m WHERE m.name LIKE ? OR m.email LIKE ? ORDER BY m.id DESC LIMIT 200', q, q) }; },
  member(b, x) { const m = one('SELECT * FROM members WHERE id=?', +b.id || 0); if (!m) throw new Bad('No existe.', 404); if (m.id === x.me.id || ADMINS.includes(m.email)) throw new Bad('Esta cuenta principal no se cambia desde aquí.');
    if (b.act === 'del') dropMember(m.id); else if (b.act === 'block') { run('UPDATE members SET blocked=1 WHERE id=?', m.id); run('DELETE FROM sessions WHERE member=?', m.id); } else if (b.act === 'unblock') run('UPDATE members SET blocked=0 WHERE id=?', m.id); else if (b.act === 'admin' || b.act === 'member') run('UPDATE members SET role=? WHERE id=?', b.act, m.id); return {}; },
  mod() { return { pend: all("SELECT p.id,p.kind,p.body,p.at,p.anon,m.name,m.id member FROM posts p JOIN members m ON m.id=p.member WHERE p.status='pend' ORDER BY p.id"), rep: all('SELECT type,target id,count(*) n FROM reports GROUP BY type,target').map(r => ({ ...r, ...one(`SELECT t.body,t.at,m.name FROM ${r.type === 'post' ? 'posts' : 'comments'} t JOIN members m ON m.id=t.member WHERE t.id=?`, r.id) })).filter(r => r.body) }; },
  modact(b) { const t = b.type === 'comment' ? 'comment' : 'post', id = +b.id || 0; if (b.act === 'ok') { if (t === 'post') run("UPDATE posts SET status='ok' WHERE id=?", id); } else if (b.act === 'del') run(`DELETE FROM ${t}s WHERE id=?`, id); else throw new Bad('Acción desconocida'); run('DELETE FROM reports WHERE type=? AND target=?', t, id); run("DELETE FROM reports WHERE (type='post' AND target NOT IN (SELECT id FROM posts)) OR (type='comment' AND target NOT IN (SELECT id FROM comments))"); return {}; },
  save(b) {
    const T = Object.hasOwn(TABLES, b.table) && TABLES[b.table]; if (!T) throw new Bad('Tabla desconocida'); const r = b.row || {}, v = {};
    for (const [k, t] of Object.entries(T)) v[k] = t === 'n' ? Math.trunc(+r[k]) || 0 : txt(r[k], t, k === 'title' ? 'el título' : '');
    for (const k of ['url', 'video']) if (v[k] && !isUrl(v[k])) throw new Bad('El enlace debe empezar por https://'); if (b.table === 'events' && !/^\d{4}-\d\d-\d\d$/.test(v.date)) throw new Bad('Falta la fecha.'); if (b.table === 'media' && !v.url) throw new Bad('Falta el enlace.');
    if (b.table === 'lessons' && !['espiritual', 'familiar', 'emocional', 'economica', 'fisica'].includes(v.area)) throw new Bad('Escoge un área.');
    const K = Object.keys(v); if (+r.id) { run(`UPDATE ${b.table} SET ${K.map(k => k + '=?')} WHERE id=?`, ...Object.values(v), +r.id); return { id: +r.id }; }
    return { id: Number(run(`INSERT INTO ${b.table}(${K}) VALUES(${K.map(() => '?')})`, ...Object.values(v)).lastInsertRowid) };
  },
  del(b) { if (!Object.hasOwn(TABLES, b.table)) throw new Bad('Tabla desconocida'); if (b.table === 'gifts') rmFile(one('SELECT file FROM gifts WHERE id=?', +b.id || 0)?.file); run(`DELETE FROM ${b.table} WHERE id=?`, +b.id || 0); return {}; },
  settings(b) {
    if (b.set) { const s = b.set; for (const k of ['whatsapp', 'video']) if (k in s) { const v = txt(s[k], 300); if (v && !isUrl(v)) throw new Bad('El enlace debe empezar por https://'); set(k, v); }
      if ('review' in s) set('review', s.review ? 1 : 0); if ('daily' in s) set('daily', Math.min(1e5, Math.max(1, Math.trunc(+s.daily) || 200))); if ('mailName' in s) set('mailName', txt(s.mailName, 60, 'el nombre del remitente')); for (const k of ['mailFrom', 'contact']) if (s[k]) set(k, cleanMail(s[k])); if (s.mailKey) set('mailKey', txt(s.mailKey, 300)); }
    return { whatsapp: get('whatsapp'), video: get('video'), review: get('review') === '1', daily: +get('daily'), mailName: get('mailName'), mailFrom: get('mailFrom'), contact: get('contact'), hasKey: !!mailKey(), ready: mailReady() };
  },
  camps() { return { ready: mailReady(), sentToday: one("SELECT count(*) n FROM sends WHERE st='ok' AND at>=?", dayStart()).n, daily: +get('daily'), aud: Object.fromEntries(Object.keys(AUD).map(a => [a, one('SELECT count(*) n FROM members m WHERE ' + audWhere(a)).n])), camps: all("SELECT c.*,(SELECT count(*) FROM sends WHERE camp=c.id) total,(SELECT count(*) FROM sends WHERE camp=c.id AND st='ok') ok,(SELECT count(*) FROM sends WHERE camp=c.id AND st='err') err FROM camps c ORDER BY id DESC LIMIT 100") }; },
  async camp(b, x) {
    if (['pause', 'resume', 'del'].includes(b.act)) { const id = +b.id || 0; if (b.act === 'del') run('DELETE FROM camps WHERE id=?', id); else run('UPDATE camps SET status=?,note=? WHERE id=? AND status=?', b.act === 'pause' ? 'pausada' : 'enviando', '', id, b.act === 'pause' ? 'enviando' : 'pausada'); return {}; }
    const c = { subject: txt(b.subject, 150, 'el asunto').replace(/[\r\n]+/g, ' '), body: txt(b.body, 10000, 'el mensaje'), btn: txt(b.btn, 40), url: txt(b.url, 400) }; if (c.url && !isUrl(c.url)) throw new Bad('El enlace del botón debe empezar por https://'); if (!c.btn !== !c.url) throw new Bad('El botón necesita texto y enlace.');
    if (!mailReady()) throw new Bad('Primero conecta el correo en Ajustes.');
    if (b.act === 'test') { try { await mail(x.me.email, '[Prueba] ' + fill(c.subject, x.me), mailHtml(fill(c.body, x.me), { ...c, out: unsub(x.me) }), unsub(x.me)); } catch (e) { throw new Bad(e.message, 502); } return {}; }
    if (b.act !== 'send') throw new Bad('Acción desconocida'); if (!Object.hasOwn(AUD, b.aud)) throw new Bad('Escoge a quién se envía.'); const ids = all('SELECT m.id FROM members m WHERE ' + audWhere(b.aud)); if (!ids.length) throw new Bad('No hay nadie en ese grupo todavía.');
    db.exec('BEGIN'); try { const id = Number(run("INSERT INTO camps(subject,body,btn,url,aud,status,at) VALUES(?,?,?,?,?,'enviando',?)", c.subject, c.body, c.btn, c.url, b.aud, now()).lastInsertRowid); for (const m of ids) run("INSERT INTO sends VALUES(?,?,'pend',NULL)", id, m.id); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } return { n: ids.length };
  }
};
const rmFile = f => { if (f) fs.rmSync(path.join(DATA, 'files', f), { force: true }); };

// ---------- HTTP
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', png: 'image/png', jpg: 'image/jpeg' };
const CSP = "default-src 'self'; script-src 'self' https://connect.facebook.net; img-src 'self' data: https://www.facebook.com https://i.ytimg.com; connect-src 'self' https://www.facebook.com https://connect.facebook.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://open.spotify.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
const HEAD = { 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', ...(SECURE ? { 'strict-transport-security': 'max-age=15552000' } : {}) };
const send = (res, s, body, h = {}) => { res.writeHead(s, { ...HEAD, 'cache-control': 'no-store', ...h }); res.end(body); };
const json = (res, s, o, h) => send(res, s, JSON.stringify(o), { 'content-type': 'application/json', ...h });
const read = (req, max) => new Promise((ok, no) => { const a = []; let n = 0; req.on('data', d => { n += d.length; if (n > max) { no(new Bad('El archivo es muy pesado.', 413)); req.pause(); } else a.push(d); }).on('end', () => ok(Buffer.concat(a))).on('error', no); });
const page = (title, body) => `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><link rel="stylesheet" href="/estilo.css"><body><main class="doc"><a href="/"><img src="/img/logo.png" width="56" height="56" alt="Luz y Vida"></a><h1>${title}</h1>${body}</main></body></html>`;
const privacy = () => page('Política de datos', `<p>Luz y Vida Music es responsable de los datos que nos das al registrarte en la plataforma de Portadores.</p><h2>Qué guardamos</h2><p>Tu nombre, tu correo, tu avance en la ruta y lo que publiques en la comunidad. Algunas publicaciones pueden hablar de tu fe: compartirlas es siempre voluntario, y puedes publicar sin tu nombre. El equipo que modera sí puede ver quién publicó.</p><h2>Para qué lo usamos</h2><p>Para darte acceso, enviarte los regalos, mandarte correos sobre la comunidad, nuestra música y nuestros eventos, y cuidar el muro. No vendemos tus datos.</p><h2>Con quién se comparte</h2><p>Usamos proveedores para alojar la plataforma y enviar los correos. En la página de registro usamos el píxel de Meta para medir nuestros anuncios; dentro de la plataforma no lo usamos.</p><h2>Tus derechos</h2><p>Puedes conocer, corregir o borrar tus datos y retirar tu autorización. En «Mi perfil» puedes cambiar tu nombre, dejar de recibir correos o borrar tu cuenta. También puedes darte de baja desde cualquier correo.</p>${get('contact') ? `<p>Escríbenos a <a href="mailto:${esc(get('contact'))}">${esc(get('contact'))}</a>.</p>` : ''}`);
const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, SELF), p = u.pathname, x = { ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim() };
    if (p === '/baja') {
      const id = u.searchParams.get('m'), t = u.searchParams.get('t'); if (!/^\d+$/.test(id || '') || !okUnsub(id, t)) return send(res, 400, page('Enlace no válido', '<p>Abre el enlace directamente desde el correo.</p>'), { 'content-type': MIME.html });
      if (req.method === 'POST') { run('UPDATE members SET mail=0 WHERE id=?', +id); return send(res, 200, page('Listo', '<p>Ya no recibirás más correos. Tu cuenta sigue activa y puedes volver a activarlos en «Mi perfil».</p>'), { 'content-type': MIME.html }); }
      return send(res, 200, page('Dejar de recibir correos', '<form method="post"><button class="btn pri">Sí, darme de baja</button></form>'), { 'content-type': MIME.html });
    }
    if (p.startsWith('/api/')) {
      const n = p.slice(5); if (req.headers.origin && req.headers.origin !== new URL(SELF).origin) throw new Bad('Origen no permitido', 403); x.me = who(req);
      if (n === 'portadores.csv' && req.method === 'GET') { if (x.me?.role !== 'admin') throw new Bad('Sin permiso', 403); const q = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replaceAll('"', '""') + '"'; }; return send(res, 200, '\ufeffNombre,Correo,Registro,Confirmado,Recibe correos,Origen\n' + all('SELECT * FROM members ORDER BY id').map(m => [m.name, m.email, new Date(m.created).toISOString().slice(0, 10), m.verified ? 'sí' : 'no', m.mail && !m.blocked ? 'sí' : 'no', m.src].map(q).join(',')).join('\n'), { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="portadores.csv"' }); }
      if (req.method !== 'POST') throw new Bad('No encontrado', 404);
      if (n === 'a/upload') { if (x.me?.role !== 'admin') throw new Bad('Sin permiso', 403); if (req.headers['content-type'] !== 'application/pdf') throw new Bad('Sube la guía en PDF.'); const g = one('SELECT * FROM gifts WHERE id=?', +u.searchParams.get('id') || 0); if (!g) throw new Bad('Guarda primero el regalo.', 404); const d = await read(req, 40e6); if (d.subarray(0, 5).toString() !== '%PDF-') throw new Bad('Ese archivo no es un PDF.'); const f = crypto.randomBytes(12).toString('hex') + '.pdf'; fs.writeFileSync(path.join(DATA, 'files', f), d); rmFile(g.file); run('UPDATE gifts SET file=?,fname=? WHERE id=?', f, txt(u.searchParams.get('name'), 200) || 'guia.pdf', g.id); return json(res, 200, {}); }
      if (!/^application\/json/.test(req.headers['content-type'] || '')) throw new Bad('Formato no permitido', 415);
      let b; const raw = await read(req, 1e5); try { b = JSON.parse(raw.toString() || '{}'); } catch { throw new Bad('Formato no válido'); } if (!b || typeof b !== 'object') throw new Bad('Formato no válido');
      const adm = n.startsWith('a/'), k = adm ? n.slice(2) : n, F = adm ? ADMIN : Object.hasOwn(PUBLIC, k) ? PUBLIC : MEMBER; if (!Object.hasOwn(F, k)) throw new Bad('No encontrado', 404);
      if (F !== PUBLIC && !x.me) throw new Bad('Vuelve a entrar.', 401); if (adm && x.me.role !== 'admin') throw new Bad('Sin permiso', 403);
      const o = await F[k](b, x); return json(res, 200, o, x.cookie ? { 'set-cookie': x.cookie } : {});
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new Bad('No encontrado', 404);
    if (p === '/privacidad') return send(res, 200, privacy(), { 'content-type': MIME.html });
    const gf = /^\/regalo\/(\d+)$/.exec(p); if (gf) { if (!who(req)) return send(res, 302, '', { location: '/' }); const g = one('SELECT * FROM gifts WHERE id=?', +gf[1]); if (!g?.file) throw new Bad('Ese regalo ya no está.', 404); res.writeHead(200, { ...HEAD, 'cache-control': 'private, no-store', 'content-type': 'application/pdf', 'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(g.fname)}` }); return fs.createReadStream(path.join(DATA, 'files', g.file)).on('error', () => res.destroy()).pipe(res); }
    if (p === '/' && who(req)) return send(res, 302, '', { location: '/app' }); if (p === '/app' && !who(req)) return send(res, 302, '', { location: '/' });
    const f = path.normalize(path.join(PUB, p === '/' ? 'index.html' : p === '/app' ? 'app.html' : decodeURIComponent(p)));
    if (!f.startsWith(PUB + path.sep) || !MIME[f.split('.').pop()] || !fs.existsSync(f)) return send(res, 404, page('No encontramos esa página', '<p><a href="/">Volver al inicio</a></p>'), { 'content-type': MIME.html });
    send(res, 200, fs.readFileSync(f), { 'content-type': MIME[f.split('.').pop()], 'cache-control': p.startsWith('/img/') ? 'public, max-age=604800' : 'no-cache' });
  } catch (e) { const s = e instanceof Bad ? e.s : e instanceof URIError ? 400 : 500; if (s === 500) console.error(e); if (!res.headersSent) json(res, s, { error: s === 500 ? 'Algo falló. Intenta de nuevo.' : e.message }); else res.destroy(); }
});
server.listen(PORT, () => console.log('Portadores escuchando en ' + PORT));
