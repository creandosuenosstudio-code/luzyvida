// Portadores de Luz y Vida — función de Supabase. Los datos viven en el esquema privado "lyv".
import postgres from 'npm:postgres@3.4.5';
import crypto from 'node:crypto';
import { Buffer } from 'node:buffer';
const env = k => Deno.env.get(k) || '';
const SITE = (env('SITE_URL') || 'https://luzyvidamusic.com').replace(/\/$/, '');
const API = env('API_URL') || env('SUPABASE_URL') + '/functions/v1/api';
const ORIGINS = [SITE, SITE.replace('://', '://www.'), ...env('EXTRA_ORIGINS').split(',').filter(Boolean)];
const ADMINS = (env('ADMIN_EMAILS') || 'agendaluzyvidaband@gmail.com').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
const MAIL_API = env('MAIL_API') || 'https://api.brevo.com/v3/smtp/email';
const sql = postgres(env('SUPABASE_DB_URL'), { prepare: false, max: 3, idle_timeout: 20, connection: { search_path: 'lyv' }, types: { bigint: { to: 20, from: [20], parse: Number, serialize: x => String(x) } }, onnotice() {} });
const q$ = q => { let i = 0; return q.replace(/\?/g, () => '$' + ++i); };
const all = async (q, ...a) => [...await sql.unsafe(q$(q), a)], one = async (q, ...a) => (await all(q, ...a))[0], run = all;
const get = async k => (await one('SELECT v FROM settings WHERE k=?', k))?.v ?? '', set = (k, v) => run('INSERT INTO settings VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, String(v));
const sha = s => crypto.createHash('sha256').update(s).digest('hex'), now = () => Date.now(), DAY = 864e5;
const LECCIONES = [
 {
  "area": "espiritual",
  "title": "Un tiempo diario con Dios",
  "body": "Una relación crece con tiempo, no con prisa. No necesitas una hora perfecta: necesitas un momento que se repita.\n\nEscoge un lugar tranquilo y una hora fija. Empieza dando gracias, lee un pasaje corto y cuéntale a Dios cómo estás de verdad.",
  "ref": "Mateo 6:6",
  "challenge": "Aparta 10 minutos hoy, a la misma hora en que lo harás mañana.",
  "video": "",
  "pos": 1
 },
 {
  "area": "espiritual",
  "title": "Que la Palabra te guíe",
  "body": "Leer la Biblia no es cumplir una tarea: es dejar que Dios alumbre el siguiente paso.\n\nLee despacio y hazte dos preguntas: ¿qué me muestra de Dios? y ¿qué cambia en mi día si lo creo?",
  "ref": "Salmo 119:105",
  "challenge": "Lee un salmo y escribe en una frase lo que vas a poner en práctica.",
  "video": "",
  "pos": 2
 },
 {
  "area": "espiritual",
  "title": "Vive con propósito",
  "body": "Lo que Dios puso en tus manos sirve para bendecir a alguien más. El propósito casi siempre empieza cerca y en pequeño.\n\nPiensa en lo que sabes hacer, en lo que te duele ver y en quién tienes al lado.",
  "ref": "Efesios 2:10",
  "challenge": "Sirve a una persona esta semana sin contarlo en redes.",
  "video": "",
  "pos": 3
 },
 {
  "area": "familiar",
  "title": "Escuchar antes de responder",
  "body": "Muchas discusiones en casa no son por lo que se dijo, sino porque nadie se sintió escuchado.\n\nAntes de contestar, repite con tus palabras lo que entendiste. Baja el tono y deja el celular a un lado.",
  "ref": "Santiago 1:19",
  "challenge": "Ten hoy una conversación de 15 minutos sin pantallas con alguien de tu familia.",
  "video": "",
  "pos": 4
 },
 {
  "area": "familiar",
  "title": "Pedir perdón y perdonar",
  "body": "Pedir perdón no te hace menos; abre una puerta que el orgullo mantiene cerrada.\n\nPerdonar tampoco es decir que no dolió ni volver a un lugar donde te hacen daño. Es entregarle a Dios la deuda y poner los límites que hagan falta.",
  "ref": "Colosenses 3:13",
  "challenge": "Escribe el nombre de alguien con quien necesitas ponerte en paz y ora por esa persona.",
  "video": "",
  "pos": 5
 },
 {
  "area": "familiar",
  "title": "Una casa que busca a Dios",
  "body": "La fe de una familia se construye en lo cotidiano: en la mesa, en el carro, antes de dormir.\n\nSi eres el único creyente en tu casa, tu manera de amar también habla.",
  "ref": "Josué 24:15",
  "challenge": "Ora hoy con tu familia, o por cada uno de ellos por su nombre.",
  "video": "",
  "pos": 6
 },
 {
  "area": "emocional",
  "title": "Ponle nombre a lo que sientes",
  "body": "Los salmos están llenos de tristeza, enojo, miedo y gozo dichos delante de Dios. Sentir no es falta de fe.\n\nCuando le pones nombre a lo que pasa por dentro, puedes llevarlo a la oración con honestidad.",
  "ref": "Salmo 42:5",
  "challenge": "Completa esta frase en oración: «Señor, hoy me siento… porque…».",
  "video": "",
  "pos": 7
 },
 {
  "area": "emocional",
  "title": "Entrega lo que te preocupa",
  "body": "Hay cargas que repasamos toda la noche sin poder resolverlas. Entregarlas es un acto que se repite, a veces varias veces al día.\n\nSepara lo que está en tus manos de lo que no. Haz lo primero y entrega lo segundo.",
  "ref": "1 Pedro 5:7",
  "challenge": "Haz dos listas: «lo que puedo hacer» y «lo que le entrego a Dios».",
  "video": "",
  "pos": 8
 },
 {
  "area": "emocional",
  "title": "No camines solo",
  "body": "Dios también sana por medio de personas. Contarle a alguien de confianza lo que vives es un paso de valentía.\n\nSi lo que sientes es muy pesado o lleva mucho tiempo, busca a tu pastor y también a un profesional de la salud mental. Pedir ayuda no contradice tu fe.",
  "ref": "Gálatas 6:2",
  "challenge": "Escríbele hoy a una persona de confianza y cuéntale cómo estás.",
  "video": "",
  "pos": 9
 },
 {
  "area": "economica",
  "title": "Mira tus números de frente",
  "body": "No se puede ordenar lo que no se mira. Ser buen administrador empieza por saber cuánto entra, cuánto sale y en qué.\n\nHazlo sin culpa: es información para decidir mejor.",
  "ref": "Lucas 14:28",
  "challenge": "Anota todos tus gastos durante los próximos 7 días.",
  "video": "",
  "pos": 10
 },
 {
  "area": "economica",
  "title": "Dar con alegría",
  "body": "La generosidad nos recuerda que el dinero es una herramienta y no nuestro dueño.\n\nDa de lo que decidiste en tu corazón, con libertad y dentro de tus posibilidades, no por presión.",
  "ref": "2 Corintios 9:7",
  "challenge": "Decide un gesto de generosidad para esta semana, así sea pequeño.",
  "video": "",
  "pos": 11
 },
 {
  "area": "economica",
  "title": "Un plan para tus deudas",
  "body": "Deber dinero quita libertad y paz. Salir toma tiempo, y el primer paso es tener el panorama completo.\n\nHaz la lista de lo que debes, a quién y con qué interés. Evita deudas nuevas mientras pagas las actuales.",
  "ref": "Proverbios 22:7",
  "challenge": "Escribe todas tus deudas en una sola hoja y ora por ese plan.",
  "video": "",
  "pos": 12
 },
 {
  "area": "fisica",
  "title": "Tu cuerpo es templo",
  "body": "Cuidar el cuerpo es una forma de gratitud, no de vanidad. No se trata de verte como otros, sino de estar disponible para lo que Dios te llama a hacer.",
  "ref": "1 Corintios 6:19-20",
  "challenge": "Da gracias hoy por tres cosas que tu cuerpo te permite hacer.",
  "video": "",
  "pos": 13
 },
 {
  "area": "fisica",
  "title": "Descansar también es obedecer",
  "body": "Jesús invitó a sus discípulos a apartarse y descansar. Vivir agotado no es señal de más fe.\n\nEl descanso nos recuerda que el mundo lo sostiene Dios, no nosotros.",
  "ref": "Marcos 6:31",
  "challenge": "Escoge una noche de esta semana para apagar las pantallas una hora antes de dormir.",
  "video": "",
  "pos": 14
 },
 {
  "area": "fisica",
  "title": "Un hábito sencillo",
  "body": "Los cambios que duran suelen empezar pequeños. Escoge algo que puedas mantener y que disfrutes.\n\nSi tienes una condición médica, consulta primero con tu médico.",
  "ref": "3 Juan 1:2",
  "challenge": "Sal a caminar un rato escuchando una canción que te acerque a Dios.",
  "video": "",
  "pos": 15
 }
];
const SCHEMA = `CREATE SCHEMA IF NOT EXISTS lyv;
CREATE TABLE IF NOT EXISTS lyv.settings(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS lyv.members(id BIGSERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, role TEXT DEFAULT 'member', created BIGINT, verified BIGINT, seen BIGINT, consent BIGINT, mail INT DEFAULT 1, blocked INT DEFAULT 0, src TEXT DEFAULT '', welcomed BIGINT);
CREATE TABLE IF NOT EXISTS lyv.codes(email TEXT PRIMARY KEY, hash TEXT, exp BIGINT, tries INT);
CREATE TABLE IF NOT EXISTS lyv.hits(k TEXT, at BIGINT); CREATE INDEX IF NOT EXISTS hits_k ON lyv.hits(k, at);
CREATE TABLE IF NOT EXISTS lyv.sessions(hash TEXT PRIMARY KEY, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, exp BIGINT);
CREATE TABLE IF NOT EXISTS lyv.lessons(id BIGSERIAL PRIMARY KEY, area TEXT, title TEXT, body TEXT, ref TEXT, challenge TEXT, video TEXT, pos INT);
CREATE TABLE IF NOT EXISTS lyv.progress(member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, lesson BIGINT REFERENCES lyv.lessons(id) ON DELETE CASCADE, at BIGINT, PRIMARY KEY(member,lesson));
CREATE TABLE IF NOT EXISTS lyv.gifts(id BIGSERIAL PRIMARY KEY, title TEXT, body TEXT, url TEXT, pos INT);
CREATE TABLE IF NOT EXISTS lyv.posts(id BIGSERIAL PRIMARY KEY, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, kind TEXT, anon INT, body TEXT, status TEXT, at BIGINT);
CREATE TABLE IF NOT EXISTS lyv.comments(id BIGSERIAL PRIMARY KEY, post BIGINT REFERENCES lyv.posts(id) ON DELETE CASCADE, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, body TEXT, status TEXT DEFAULT 'ok', at BIGINT);
CREATE TABLE IF NOT EXISTS lyv.reacts(post BIGINT REFERENCES lyv.posts(id) ON DELETE CASCADE, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, PRIMARY KEY(post,member));
CREATE TABLE IF NOT EXISTS lyv.reports(type TEXT, target BIGINT, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, at BIGINT, PRIMARY KEY(type,target,member));
CREATE TABLE IF NOT EXISTS lyv.media(id BIGSERIAL PRIMARY KEY, title TEXT, body TEXT, url TEXT, pos INT);
CREATE TABLE IF NOT EXISTS lyv.events(id BIGSERIAL PRIMARY KEY, title TEXT, date TEXT, time TEXT, place TEXT, body TEXT, url TEXT);
CREATE TABLE IF NOT EXISTS lyv.camps(id BIGSERIAL PRIMARY KEY, subject TEXT, body TEXT, btn TEXT, url TEXT, aud TEXT, status TEXT, note TEXT DEFAULT '', at BIGINT);
CREATE TABLE IF NOT EXISTS lyv.sends(camp BIGINT REFERENCES lyv.camps(id) ON DELETE CASCADE, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, st TEXT, at BIGINT, PRIMARY KEY(camp,member));
CREATE TABLE IF NOT EXISTS lyv.fin_fixed(id BIGSERIAL PRIMARY KEY, title TEXT NOT NULL, amount BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS lyv.fin_debt(id BIGSERIAL PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, amount BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS lyv.fin_mov(id BIGSERIAL PRIMARY KEY, date TEXT NOT NULL, kind TEXT NOT NULL, amount BIGINT NOT NULL, title TEXT NOT NULL, tag TEXT DEFAULT '', note TEXT DEFAULT '', who TEXT DEFAULT '', at BIGINT); CREATE INDEX IF NOT EXISTS fin_mov_d ON lyv.fin_mov(date);
ALTER TABLE lyv.members ADD COLUMN IF NOT EXISTS avatar TEXT DEFAULT ''; ALTER TABLE lyv.posts ADD COLUMN IF NOT EXISTS img TEXT DEFAULT '';
ALTER TABLE lyv.members ADD COLUMN IF NOT EXISTS city TEXT DEFAULT '', ADD COLUMN IF NOT EXISTS region TEXT DEFAULT '', ADD COLUMN IF NOT EXISTS country TEXT DEFAULT '';
CREATE TABLE IF NOT EXISTS lyv.tests(id BIGSERIAL PRIMARY KEY, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, at BIGINT, s0 INT, s1 INT, s2 INT, s3 INT, s4 INT);
CREATE TABLE IF NOT EXISTS lyv.contacts(id BIGSERIAL PRIMARY KEY, member BIGINT REFERENCES lyv.members(id) ON DELETE CASCADE, kind TEXT, org TEXT, city TEXT, date TEXT, phone TEXT, body TEXT, status TEXT DEFAULT 'nueva', at BIGINT);
ALTER TABLE lyv.tests ADD COLUMN IF NOT EXISTS v INT DEFAULT 1, ADD COLUMN IF NOT EXISTS ev TEXT DEFAULT '', ADD COLUMN IF NOT EXISTS ck TEXT;
CREATE TABLE IF NOT EXISTS lyv.tvid(id BIGSERIAL PRIMARY KEY, at BIGINT, name TEXT, pred INT, rel TEXT, grp TEXT, s TEXT, s2 TEXT);
CREATE TABLE IF NOT EXISTS lyv.plan(k TEXT PRIMARY KEY, v TEXT NOT NULL, at BIGINT NOT NULL);
ALTER TABLE lyv.members ADD COLUMN IF NOT EXISTS num INT; CREATE UNIQUE INDEX IF NOT EXISTS members_num ON lyv.members(num);
UPDATE lyv.members m SET num=x.n+(SELECT coalesce(max(num),0) FROM lyv.members) FROM (SELECT id,row_number() OVER (ORDER BY verified,id) n FROM lyv.members WHERE verified IS NOT NULL AND num IS NULL) x WHERE m.id=x.id;`;
let SECRET = '';
async function init() {
  if (SECRET) return;
  if (!(await sql.unsafe("SELECT 1 FROM information_schema.columns WHERE table_schema='lyv' AND table_name='tests' AND column_name='ck'")).length || !await get('secret')) await sql.begin(async t => {
    await t.unsafe('SELECT pg_advisory_xact_lock(7312026)'); await t.unsafe(SCHEMA);
    if ((await t.unsafe("SELECT 1 FROM lyv.settings WHERE k='secret'")).length) return;
    for (const [k, v] of Object.entries({ whatsapp: 'https://chat.whatsapp.com/JrhT009rrjaJWRWdSAFcEL', video: 'https://vimeo.com/1220939175', review: '1', daily: '200', mailName: 'Luz y Vida Music', mailFrom: 'hola@luzyvidamusic.com', secret: crypto.randomBytes(32).toString('hex') })) await t.unsafe('INSERT INTO lyv.settings VALUES($1,$2)', [k, v]);
    for (const l of LECCIONES) await t.unsafe('INSERT INTO lyv.lessons(area,title,body,ref,challenge,video,pos) VALUES($1,$2,$3,$4,$5,$6,$7)', [l.area, l.title, l.body, l.ref, l.challenge, l.video, l.pos]);
    for (const g of [['Guía completa para ser un cristiano integral', 'Los 5 pasos explicados a profundidad, con herramientas prácticas.', 1], ['Guía de administración financiera bíblica', 'Principios y herramientas para manejar tu dinero con sabiduría.', 2], ['Plan de 30 días de alimentación, ejercicio y descanso', 'Hábitos simples y sostenibles para cuidar tu cuerpo.', 3]]) await t.unsafe("INSERT INTO lyv.gifts(title,body,url,pos) VALUES($1,$2,'',$3)", g);
  });
  SECRET = await get('secret');
  // Reloj: cada minuto la base llama a esta función para despachar las campañas pendientes.
  try { await sql.unsafe('CREATE EXTENSION IF NOT EXISTS pg_cron; CREATE EXTENSION IF NOT EXISTS pg_net;'); await sql.unsafe('SELECT cron.schedule($1,$2,$3)', ['lyv-campanas', '* * * * *', `SELECT net.http_post(url:='${API}/tick', headers:='{"content-type":"application/json"}'::jsonb, body:=jsonb_build_object('s',(SELECT encode(sha256(('tick'||v)::bytea),'hex') FROM lyv.settings WHERE k='secret'))) WHERE EXISTS(SELECT 1 FROM lyv.camps WHERE status='enviando')`]); } catch (e) { console.error('reloj:', e.message); }
}
const mailKey = async () => env('BREVO_KEY') || await get('mailKey'), mailReady = async () => !!(await mailKey() && await get('mailFrom'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const isUrl = s => { try { return new URL(s).protocol === 'https:'; } catch { return false; } };
class Bad extends Error { constructor(m, s = 400) { super(m); this.s = s; } }

// ---------- correo
// Número de Portador: consecutivo, se asigna una sola vez al quedar registrado.
const numero = id => sql.begin(async t => { await t.unsafe('SELECT pg_advisory_xact_lock(7312027)'); await t.unsafe('UPDATE lyv.members SET num=(SELECT coalesce(max(num),0)+1 FROM lyv.members) WHERE id=$1 AND num IS NULL', [id]); return (await t.unsafe('SELECT num FROM lyv.members WHERE id=$1', [id]))[0].num; });
const unsub = m => `${API}/baja?m=${m.id}&t=${crypto.createHmac('sha256', SECRET).update('baja' + m.id).digest('hex')}`;
const okUnsub = (id, t) => { const w = crypto.createHmac('sha256', SECRET).update('baja' + id).digest(), g = Buffer.from(String(t || ''), 'hex'); return g.length === w.length && crypto.timingSafeEqual(g, w); };
function mailHtml(text, { btn, url, out } = {}) {
  const ps = esc(text).split(/\n{2,}/).map(p => `<p style="margin:0 0 16px">${p.replace(/\n/g, '<br>')}</p>`).join('');
  return `<!doctype html><html lang="es"><body style="margin:0;background:#EEF1EC"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden" cellpadding="0" cellspacing="0"><tr><td style="background:#0B1D21;padding:20px 28px"><img src="${SITE}/img/logo.png" width="44" height="44" alt="Luz y Vida" style="border-radius:10px;display:block"></td></tr><tr><td style="padding:28px;font:16px/1.6 Arial,sans-serif;color:#14211F">${ps}${btn && url ? `<p style="margin:24px 0 8px"><a href="${esc(url)}" style="background:#F4FF3D;color:#0A0A0A;font-weight:bold;text-decoration:none;padding:14px 24px;border-radius:99px;display:inline-block">${esc(btn)}</a></p>` : ''}</td></tr>${out ? `<tr><td style="padding:0 28px 24px;font:13px/1.5 Arial,sans-serif;color:#5C6B68">Recibes este correo porque eres Portador de Luz y Vida. <a href="${esc(out.replace(API + '/baja', SITE + '/baja.html'))}" style="color:#5C6B68">No quiero recibir más correos</a></td></tr>` : ''}</table></td></tr></table></body></html>`;
}
async function mail(to, subject, html, out) {
  if (!await mailReady()) throw new Error('El correo no está conectado');
  const r = await fetch(MAIL_API, { method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'api-key': await mailKey(), 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ sender: { name: await get('mailName') || 'Luz y Vida Music', email: await get('mailFrom') }, to: [{ email: to }], subject, htmlContent: html, ...(out ? { headers: { 'List-Unsubscribe': `<${out}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}) }) });
  if (!r.ok) { let m = ''; try { m = (await r.json()).message; } catch {} throw new Error('Brevo rechazó el correo: ' + String(m || r.status).slice(0, 160)); }
}
const fill = (t, m) => String(t).replaceAll('{nombre}', m.name.split(' ')[0]);
async function welcome(m) {
  if (m.welcomed || !m.mail) return; await run('UPDATE members SET welcomed=? WHERE id=?', now(), m.id);
  try { await mail(m.email, m.num ? `Eres el Portador número ${m.num} de Luz y Vida` : 'Ya eres Portador de Luz y Vida', mailHtml(fill('Hola {nombre}:\n\n' + (m.num ? `Felicitaciones, eres el Portador número ${m.num} de Luz y Vida. ` : '') + 'Qué alegría tenerte aquí. Tus 3 regalos ya te esperan en la plataforma, junto con el primer paso de la ruta.\n\nEntra cuando quieras con este mismo correo.\n\nLuz y Vida Music', m), { btn: 'Entrar a la plataforma', url: SITE + '/app.html', out: unsub(m) }), unsub(m)); } catch (e) { console.error('bienvenida:', e.message); }
}
const AUD = { todos: 'TRUE', sinruta: 'NOT EXISTS(SELECT 1 FROM progress p WHERE p.member=m.id)', enruta: 'EXISTS(SELECT 1 FROM progress p WHERE p.member=m.id)', ausentes: 'm.seen<' };
const audWhere = a => 'm.verified IS NOT NULL AND m.mail=1 AND m.blocked=0 AND ' + (a === 'ausentes' ? 'm.seen<' + (now() - 14 * DAY) : AUD[a] || 'FALSE');
const today = () => new Date(now() - 5 * 36e5).toISOString().slice(0, 10), dayStart = () => Date.parse(today() + 'T05:00:00Z');
async function tick() {
  if (!await mailReady()) return; let fails = 0; const end = now() + 45e3;
  await run("UPDATE sends SET st='err' WHERE st='env' AND at<?", now() - 6e5);
  while (now() < end) {
    const c = await one("SELECT * FROM camps WHERE status='enviando' ORDER BY id LIMIT 1"); if (!c) return;
    if ((await one("SELECT count(*) n FROM sends WHERE st IN ('ok','env') AND at>=?", dayStart())).n >= (+await get('daily') || 200)) return;
    const s = await one("UPDATE sends SET st='env',at=? WHERE (camp,member)=(SELECT camp,member FROM sends WHERE camp=? AND st='pend' ORDER BY member LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING member", now(), c.id);
    if (!s) { if (!await one("SELECT 1 x FROM sends WHERE camp=? AND st IN ('pend','env') LIMIT 1", c.id)) await run("UPDATE camps SET status='enviada' WHERE id=?", c.id); else return; continue; }
    const m = await one('SELECT * FROM members WHERE id=?', s.member), mark = st => run('UPDATE sends SET st=?,at=? WHERE camp=? AND member=?', st, now(), c.id, s.member);
    try { if (!m || !m.mail || m.blocked || !m.verified) { await mark('omit'); continue; } const u = unsub(m); await mail(m.email, fill(c.subject, m), mailHtml(fill(c.body, m), { btn: c.btn, url: c.url, out: u }), u); await mark('ok'); fails = 0; }
    catch (e) { await mark('err'); if (++fails >= 5) { await run("UPDATE camps SET status='pausada',note=? WHERE id=?", 'Se pausó porque fallaron 5 correos seguidos. ' + e.message, c.id); return; } }
    await new Promise(r => setTimeout(r, +env('PAUSE') || 400));
  }
}
const bg = p => { p = p.catch(e => console.error(e)); try { EdgeRuntime.waitUntil(p); } catch {} };

// ---------- acceso
async function limit(k, max, ms) { k = sha(SECRET + k).slice(0, 32); if ((await one('SELECT count(*) n FROM hits WHERE k=? AND at>?', k, now() - ms)).n >= max) throw new Bad('Demasiados intentos. Espera unos minutos y vuelve a probar.', 429); await run('INSERT INTO hits VALUES(?,?)', k, now()); }
async function clean() { await run('DELETE FROM hits WHERE at<?', now() - 36e5); await run('DELETE FROM sessions WHERE exp<?', now()); await run('DELETE FROM codes WHERE exp<?', now()); await run('DELETE FROM members WHERE verified IS NULL AND created<?', now() - 30 * DAY); }
const cleanMail = e => { e = String(e || '').trim().toLowerCase(); if (e.length > 200 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(e)) throw new Bad('Revisa tu correo: parece incompleto.'); return e; };
const txt = (v, max, label) => { v = String(v ?? '').trim(); if (label && !v) throw new Bad('Falta ' + label + '.'); if (v.length > max) throw new Bad((label ? 'Es muy largo: ' + label : 'El texto es muy largo') + ' (máximo ' + max + ' letras).'); return v; };
const PAIS = (() => { try { const d = new Intl.DisplayNames('es', { type: 'region' }); return c => { try { return c ? d.of(c) : ''; } catch { return c; } }; } catch { return c => c || ''; } })();
const place = b => { if (!b || !b.city) return { city: '', region: '', country: '' }; const city = txt(b.city, 80), region = txt(b.region, 80), country = String(b.country || ''); if (!/^[A-Z]{2}$/.test(country) || /^(ZZ|EU|EZ|UN|X[AB]|QO)$/.test(country) || PAIS(country) === country) throw new Bad('Escoge tu país.'); if (/[<>]|https?:/i.test(city + region)) throw new Bad('Escribe solo tu ciudad.'); return { city, region, country }; };
const codeHash = (e, c) => crypto.createHmac('sha256', SECRET).update(e + ':' + c).digest('hex');
async function sendCode(email) {
  const c = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
  await run('INSERT INTO codes VALUES(?,?,?,0) ON CONFLICT(email) DO UPDATE SET hash=excluded.hash,exp=excluded.exp,tries=0', email, codeHash(email, c), now() + 15 * 6e4);
  if (!await mailReady()) { if (ADMINS.includes(email)) { console.log('Código de administrador para ' + email + ': ' + c); return; } throw new Bad('Todavía no podemos enviar correos. Intenta más tarde.', 503); }
  try { await mail(email, c + ' es tu código de Luz y Vida', mailHtml(`Tu código para entrar es:\n\n${c}\n\nVence en 15 minutos. Si no lo pediste, ignora este correo.`)); }
  catch (e) { console.error('código:', e.message); if (ADMINS.includes(email)) console.log('Código de administrador para ' + email + ': ' + c); throw new Bad('No pudimos enviar el código. Intenta de nuevo en un momento.', 502); }
}
async function open(id) { const t = crypto.randomBytes(32).toString('hex'); await run('INSERT INTO sessions VALUES(?,?,?)', sha(t), id, now() + 365 * DAY); return t; }
async function who(req) {
  const t = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.get('authorization') || ''); if (!t) return null;
  const s = await one('SELECT m.*,s.hash FROM sessions s JOIN members m ON m.id=s.member WHERE s.hash=? AND s.exp>?', sha(t[1]), now());
  if (!s || s.blocked) return null; if (now() - (s.seen || 0) > 36e5) await run('UPDATE members SET seen=? WHERE id=?', now(), s.id); return s;
}
// ---------- API
// 28 respuestas de 0 a 3 (la 10, índice 9, puede ser -1: no aplica). Solo se guarda el porcentaje de cada área.
function porArea(r) {
  const P = [0, 4, 10, 16, 22, 28]; if (!Array.isArray(r) || r.length !== 28 || !r.every((v, i) => Number.isInteger(v) && v <= 3 && v >= (i === 9 ? -1 : 0))) throw new Bad(Array.isArray(r) && r.length === 15 ? 'El test cambió. Actualiza la página para hacer el nuevo.' : 'Falta responder alguna pregunta.');
  return [0, 1, 2, 3, 4].map(i => { const l = r.slice(P[i], P[i + 1]).filter(v => v >= 0); return Math.round(l.reduce((a, c) => a + c, 0) / (l.length * 3) * 100); });
}
const PUBLIC = {
  // Test sin registro: se guarda sin nombre ni correo. Con «ck» se reemplaza si la persona se registra después.
  async testanon(b, x) { const s = porArea(b.r); await limit('ta' + x.ip, 400, 36e5); const ck = crypto.randomBytes(16).toString('hex'); await run('INSERT INTO tests(at,s0,s1,s2,s3,s4,v,ev,ck) VALUES(?,?,?,?,?,?,2,?,?)', now(), ...s, txt(b.ev, 50), ck); return { ck }; },
  async start(b, x) {
    const email = cleanMail(b.email), name = txt(b.name, 60, 'tu nombre'); if (/[<>]|https?:/i.test(name)) throw new Bad('Escribe solo tu nombre.');
    if (b.accept !== true) throw new Bad('Para registrarte necesitas aceptar la política de datos.');
    const L = place(b.place); await limit('ip' + x.ip, 400, 36e5); await limit('em' + email, 4, 9e5);
    const admin = ADMINS.includes(email), v = admin ? null : now();
    // Correo nuevo: entra de una vez, sin código. Si ya existe (o es administrador), pide el código para que nadie entre a una cuenta ajena.
    const m = await one("INSERT INTO members(email,name,role,created,consent,src,verified,seen,city,region,country) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET name=excluded.name,city=excluded.city,region=excluded.region,country=excluded.country,consent=excluded.consent,verified=excluded.verified,seen=excluded.seen WHERE members.verified IS NULL AND members.blocked=0 RETURNING *", email, name, admin ? 'admin' : 'member', now(), now(), txt(b.src, 80), v, v, L.city, L.region, L.country);
    if (m && !admin) { m.num = await numero(m.id); bg(welcome(m)); return { isNew: true, token: await open(m.id) }; }
    const e = m || await one('SELECT * FROM members WHERE email=?', email); let sent = true; if (!e.blocked) try { await sendCode(email); } catch (z) { if (!/^test/.test(String(b.src || ''))) throw z; sent = false; } return { code: true, sent, whatsapp: await get('whatsapp') };
  },
  async login(b, x) {
    const email = cleanMail(b.email); await limit('ip' + x.ip, 400, 36e5); await limit('em' + email, 4, 9e5);
    const m = await one('SELECT * FROM members WHERE email=?', email); if (m && !m.blocked) await sendCode(email).catch(e => { if (e.s === 503) throw e; }); return {};
  },
  async verify(b, x) {
    const email = cleanMail(b.email), code = String(b.code || '').replace(/\D/g, ''); await limit('vf' + x.ip, 80, 36e5);
    const c = await one('UPDATE codes SET tries=tries+1 WHERE email=? AND exp>? AND tries<5 RETURNING hash', email, now()); if (!c) throw new Bad('Ese código ya venció. Pide uno nuevo.');
    if (!crypto.timingSafeEqual(Buffer.from(c.hash), Buffer.from(codeHash(email, code)))) throw new Bad('El código no coincide. Revísalo e intenta de nuevo.');
    await run('DELETE FROM codes WHERE email=?', email); const m = await one('SELECT * FROM members WHERE email=?', email); if (!m || m.blocked) throw new Bad('Esta cuenta no puede entrar.', 403);
    const isNew = !m.verified; await run('UPDATE members SET verified=coalesce(verified,?::bigint),seen=?,role=? WHERE id=?', now(), now(), ADMINS.includes(email) ? 'admin' : m.role, m.id);
    m.num = await numero(m.id); const t = await open(m.id);
    if (isNew) bg(welcome(m)); bg(clean()); return { isNew, token: t };
  }
};
// ---------- fotos (Supabase Storage, carpeta pública "muro" con nombres al azar)
const STO = env('SUPABASE_URL') + '/storage/v1', imgUrl = p => p ? STO + '/object/public/muro/' + p : '';
const sto = (path, method, body, type) => { const k = env('SUPABASE_SERVICE_ROLE_KEY'); return fetch(STO + path, { method, signal: AbortSignal.timeout(20000), headers: { apikey: k, authorization: 'Bearer ' + k, 'content-type': type || 'application/json', 'cache-control': 'max-age=31536000' }, body }); };
async function saveImg(b64) {
  const d = Buffer.from(String(b64), 'base64'); if (d.length < 100 || d[0] !== 0xff || d[1] !== 0xd8 || d[2] !== 0xff) throw new Bad('Esa foto no se pudo leer. Prueba con otra.'); if (d.length > 15e5) throw new Bad('La foto pesa demasiado.', 413);
  const p = crypto.randomBytes(16).toString('hex') + '.jpg', up = () => sto('/object/muro/' + p, 'POST', d, 'image/jpeg'); let r = await up();
  if (!r.ok) { await r.text(); const c = await sto('/bucket', 'POST', JSON.stringify({ id: 'muro', name: 'muro', public: true, file_size_limit: 2e6, allowed_mime_types: ['image/jpeg'] })); await c.text(); r = await up(); }
  const m = await r.text(); if (!r.ok) { console.error('foto:', r.status, m); throw new Bad('No pudimos guardar la foto. Intenta de nuevo.', 502); } return p;
}
const dropImgs = l => { l = l.filter(Boolean); if (l.length) bg(sto('/object/muro', 'DELETE', JSON.stringify({ prefixes: l })).then(r => r.text())); };
const short = n => { const p = n.trim().split(/\s+/); return p[0] + (p[1] ? ' ' + p[1][0].toUpperCase() + '.' : ''); };
const postOut = (p, me) => ({ id: p.id, kind: p.kind, body: p.body, at: p.at, status: p.status, mine: p.member === me.id, name: p.anon ? 'Un Portador' : short(p.name), band: !p.anon && p.role === 'admin', num: p.anon ? null : p.num, city: p.anon ? '' : p.city, country: p.anon ? '' : p.country, avatar: p.anon ? '' : imgUrl(p.avatar), img: imgUrl(p.img), reacts: p.r, comments: p.c, reacted: !!p.me });
const POSTQ = `SELECT p.*,m.name,m.role,m.avatar,m.num,m.city,m.country,(SELECT count(*) FROM reacts WHERE post=p.id) r,(SELECT count(*) FROM comments WHERE post=p.id AND status='ok') c,(SELECT 1 FROM reacts WHERE post=p.id AND member=?) me FROM posts p JOIN members m ON m.id=p.member `;
const seePost = async (id, me) => { const p = await one('SELECT * FROM posts WHERE id=?', +id || 0); if (!p || (p.status !== 'ok' && me.role !== 'admin')) throw new Bad('Esa publicación ya no está.', 404); return p; };
const testOut = t => ({ at: t.at, s: [t.s0, t.s1, t.s2, t.s3, t.s4] });
const INVITA = { iglesia: 'Visita a una iglesia', evento: 'Concierto o evento', entrevista: 'Entrevista o colaboración', otro: 'Otro mensaje' };
const giftOut = g => ({ id: g.id, title: g.title, body: g.body, url: g.url, has: !!g.url });
const MEMBER = {
  async boot(b, x) {
    const me = x.me; return { me: { name: me.name, email: me.email, role: me.role, mail: !!me.mail, avatar: imgUrl(me.avatar), city: me.city, region: me.region, country: me.country, num: me.num }, total: (await one('SELECT coalesce(max(num),0) n FROM members')).n, tests: (await all('SELECT * FROM tests WHERE member=? AND v=2 ORDER BY id DESC LIMIT 2', me.id)).map(testOut), whatsapp: await get('whatsapp'), video: await get('video'), review: await get('review') === '1',
      lessons: await all('SELECT * FROM lessons ORDER BY pos,id'), done: (await all('SELECT lesson FROM progress WHERE member=?', me.id)).map(r => r.lesson), gifts: (await all('SELECT * FROM gifts ORDER BY pos,id')).map(giftOut),
      media: await all('SELECT * FROM media ORDER BY pos,id DESC'), events: await all('SELECT * FROM events WHERE date>=? ORDER BY date,time', me.role === 'admin' ? '0' : today()), today: today(), members: (await one('SELECT count(*) n FROM members WHERE verified IS NOT NULL')).n,
      todo: me.role === 'admin' ? await modCount() : 0, inv: me.role === 'admin' ? await invCount() : 0 };
  },
  async done(b, x) { if (!await one('SELECT 1 x FROM lessons WHERE id=?', +b.id || 0)) throw new Bad('Esa lección ya no está.', 404); b.on ? await run('INSERT INTO progress VALUES(?,?,?) ON CONFLICT DO NOTHING', x.me.id, +b.id, now()) : await run('DELETE FROM progress WHERE member=? AND lesson=?', x.me.id, +b.id); return {}; },
  async posts(b, x) { const k = ['oracion', 'testimonio', 'charla'].includes(b.kind) ? b.kind : '', z = b.kind === 'cerca' ? x.me.country || '-' : ''; return { posts: (await all(POSTQ + "WHERE (p.status='ok' OR (p.status='pend' AND p.member=?)) AND (?::text='' OR p.kind=?) AND (?::text='' OR (p.anon=0 AND m.country=?)) AND p.id<? ORDER BY p.id DESC LIMIT 20", x.me.id, x.me.id, k, k, z, z, +b.before || 9e15)).map(p => postOut(p, x.me)) }; },
  async post(b, x) {
    await limit('po' + x.me.id, 8, 36e5); const kind = ['oracion', 'testimonio', 'charla'].includes(b.kind) ? b.kind : 'charla', body = txt(b.body, 1500, b.img ? '' : 'el mensaje'), img = b.img ? await saveImg(b.img) : '';
    const st = await get('review') === '1' && x.me.role !== 'admin' ? 'pend' : 'ok'; await run('INSERT INTO posts(member,kind,anon,body,status,at,img) VALUES(?,?,?,?,?,?,?)', x.me.id, kind, b.anon ? 1 : 0, body, st, now(), img); return { status: st };
  },
  async delpost(b, x) { dropImgs((await run('DELETE FROM posts WHERE id=? AND member=? RETURNING img', +b.id || 0, x.me.id)).map(p => p.img)); return {}; },
  async react(b, x) { const p = await seePost(b.id, x.me); b.on ? await run('INSERT INTO reacts VALUES(?,?) ON CONFLICT DO NOTHING', p.id, x.me.id) : await run('DELETE FROM reacts WHERE post=? AND member=?', p.id, x.me.id); return {}; },
  async comments(b, x) { const p = await seePost(b.id, x.me); return { comments: (await all("SELECT c.*,m.name,m.role,m.avatar FROM comments c JOIN members m ON m.id=c.member WHERE c.post=? AND c.status='ok' ORDER BY c.id LIMIT 200", p.id)).map(c => ({ id: c.id, body: c.body, at: c.at, name: p.anon && c.member === p.member ? 'Un Portador' : short(c.name), avatar: p.anon && c.member === p.member ? '' : imgUrl(c.avatar), band: c.role === 'admin' && !(p.anon && c.member === p.member), mine: c.member === x.me.id })) }; },
  async comment(b, x) { await limit('co' + x.me.id, 30, 36e5); const p = await seePost(b.id, x.me), body = txt(b.body, 600, 'el comentario'); if (x.me.role !== 'admin' && await get('review') === '1' && /https?:|www\./i.test(body)) throw new Bad('Los comentarios no pueden llevar enlaces.'); await run('INSERT INTO comments(post,member,body,at) VALUES(?,?,?,?)', p.id, x.me.id, body, now()); return {}; },
  async delcomment(b, x) { await run('DELETE FROM comments WHERE id=? AND member=?', +b.id || 0, x.me.id); return {}; },
  async report(b, x) { const t = b.type === 'comment' ? 'comment' : 'post'; if (!await one(`SELECT 1 x FROM ${t}s WHERE id=?`, +b.id || 0)) throw new Bad('Ya no está.', 404); await run('INSERT INTO reports VALUES(?,?,?,?) ON CONFLICT DO NOTHING', t, +b.id, x.me.id, now()); return {}; },
  async profile(b, x) { await run('UPDATE members SET name=?,mail=? WHERE id=?', txt(b.name, 60, 'tu nombre'), b.mail ? 1 : 0, x.me.id); return {}; },
  async place(b, x) { const L = place(b.place); if (!L.city) throw new Bad('Falta tu ciudad.'); await run('UPDATE members SET city=?,region=?,country=? WHERE id=?', L.city, L.region, L.country, x.me.id); return L; },
  // Portadores del mismo país, primero los de la misma ciudad. Nunca muestra correos.
  async near(b, x) { const m = x.me, W = 'FROM members WHERE verified IS NOT NULL AND blocked=0 AND country=? AND id<>?', C = ' AND lower(city)=lower(?) AND region=?'; if (!m.country) return { city: 0, country: 0, people: [] };
    return { city: (await one('SELECT count(*) n ' + W + C, m.country, m.id, m.city, m.region)).n, country: (await one('SELECT count(*) n ' + W, m.country, m.id)).n, people: (await all(`SELECT name,avatar,city,(lower(city)=lower(?) AND region=?) c ${W} ORDER BY c DESC,seen DESC LIMIT 24`, m.city, m.region, m.country, m.id)).map(p => ({ name: short(p.name), avatar: imgUrl(p.avatar), city: p.city, same: p.c })) }; },
  // Test del cristiano integral: 15 respuestas de 0 a 3, tres por área. Solo se guarda el resultado de cada área.
  async test(b, x) { const s = porArea(b.r); await limit('te' + x.me.id, 10, 36e5); if (b.ck) await run('DELETE FROM tests WHERE ck=? AND member IS NULL', String(b.ck)); await run('INSERT INTO tests(member,at,s0,s1,s2,s3,s4,v,ev) VALUES(?,?,?,?,?,?,?,2,?)', x.me.id, now(), ...s, txt(b.ev, 50)); return {}; },
  async contact(b, x) {
    const kind = Object.hasOwn(INVITA, b.kind) ? b.kind : 'otro', org = txt(b.org, 120), city = txt(b.city, 120), body = txt(b.body, 1500, 'el mensaje'), date = b.date || '', phone = String(b.phone || '').replace(/[^\d+]/g, '');
    if (date && !goodDate(date)) throw new Bad('Revisa la fecha.'); if (!/^\+\d{8,15}$/.test(phone)) throw new Bad('Escribe tu WhatsApp con el código de país, por ejemplo +57 300 123 4567.'); await limit('in' + x.me.id, 5, 36e5);
    await run('INSERT INTO contacts(member,kind,org,city,date,phone,body,at) VALUES(?,?,?,?,?,?,?,?)', x.me.id, kind, org, city, date, phone, body, now());
    bg((async () => { if (!await mailReady()) return; for (const to of ADMINS) await mail(to, 'Nueva solicitud: ' + INVITA[kind], mailHtml([x.me.name + ' (' + x.me.email + ')', INVITA[kind] + (org ? ' · ' + org : ''), [city, date].filter(Boolean).join(' · '), 'WhatsApp: ' + phone, body].filter(Boolean).join('\n\n'), { btn: 'Ver solicitudes', url: SITE + '/app.html' })); })()); return {};
  },
  async avatar(b, x) { await limit('av' + x.me.id, 10, 36e5); const p = b.img ? await saveImg(b.img) : ''; await run('UPDATE members SET avatar=? WHERE id=?', p, x.me.id); dropImgs([x.me.avatar]); return { avatar: imgUrl(p) }; },
  async leave(b, x) { if (b.sure !== true) throw new Bad('Confirma primero.'); if (x.me.role === 'admin') throw new Bad('Una cuenta de administrador no se borra desde aquí.'); await dropMember(x.me.id); return {}; },
  async logout(b, x) { await run('DELETE FROM sessions WHERE hash=?', x.me.hash); return {}; }
};
const dropMember = async id => { dropImgs((await all('SELECT img i FROM posts WHERE member=? UNION ALL SELECT avatar FROM members WHERE id=?', id, id)).map(r => r.i)); await run('DELETE FROM codes WHERE email=(SELECT email FROM members WHERE id=?)', id); await run('DELETE FROM members WHERE id=?', id); };
const invCount = async () => (await one("SELECT count(*) n FROM contacts WHERE status='nueva'")).n;
const modCount = async () => (await one("SELECT (SELECT count(*) FROM posts WHERE status='pend')+(SELECT count(DISTINCT type||target) FROM reports) n")).n;
const TABLES = { lessons: { area: 20, title: 120, body: 6000, ref: 80, challenge: 400, video: 300, pos: 'n' }, gifts: { title: 120, body: 400, url: 400, pos: 'n' }, media: { title: 120, body: 300, url: 400, pos: 'n' }, events: { title: 120, date: 10, time: 5, place: 160, body: 600, url: 400 } };
const ADMIN = {
  async stats() { const c = async q => (await one(q)).n, V = 'FROM members WHERE verified IS NOT NULL'; return { total: await c('SELECT count(*) n ' + V), week: await c(`SELECT count(*) n ${V} AND verified>${now() - 7 * DAY}`), active: await c(`SELECT count(*) n ${V} AND seen>${now() - 7 * DAY}`), mail: await c(`SELECT count(*) n ${V} AND mail=1 AND blocked=0`), pending: await c('SELECT count(*) n FROM members WHERE verified IS NULL'), started: await c('SELECT count(DISTINCT member) n FROM progress'), issued: await c('SELECT coalesce(max(num),0) n FROM members'), test: await one('SELECT count(*) n,round(avg(s0))::int s0,round(avg(s1))::int s1,round(avg(s2))::int s2,round(avg(s3))::int s3,round(avg(s4))::int s4 FROM (SELECT DISTINCT ON (coalesce(member,-id)) * FROM tests WHERE v=2 ORDER BY coalesce(member,-id),id DESC) t'), noplace: await c(`SELECT count(*) n ${V} AND country=''`), countries: await all(`SELECT country,count(*) n ${V} AND country<>'' GROUP BY 1 ORDER BY 2 DESC,1`), cities: await all(`SELECT city,region,country,count(*) n ${V} AND country<>'' GROUP BY 1,2,3 ORDER BY 4 DESC,1 LIMIT 100`),
    days: await Promise.all(Array.from({ length: 14 }, async (_, i) => { const a = dayStart() - (13 - i) * DAY; return { d: new Date(a).toISOString().slice(0, 10), n: (await one('SELECT count(*) n FROM members WHERE verified>=? AND verified<?', a, a + DAY)).n }; })) }; },
  async members(b) { const q = '%' + String(b.q || '').replace(/[%_]/g, '') + '%'; return { members: await all('SELECT m.id,m.name,m.email,m.role,m.created,m.verified,m.seen,m.mail,m.blocked,m.src,m.city,m.country,m.num,(SELECT count(*) FROM progress WHERE member=m.id) done FROM members m WHERE m.name ILIKE ? OR m.email ILIKE ? OR m.city ILIKE ? OR m.num::text=? ORDER BY m.id DESC LIMIT 200', q, q, q, String(b.q || '').replace(/\D/g, '') || '-') }; },
  async member(b, x) { const m = await one('SELECT * FROM members WHERE id=?', +b.id || 0); if (!m) throw new Bad('No existe.', 404); if (m.id === x.me.id || ADMINS.includes(m.email)) throw new Bad('Esta cuenta principal no se cambia desde aquí.');
    if (b.act === 'del') await dropMember(m.id); else if (b.act === 'block') { await run('UPDATE members SET blocked=1 WHERE id=?', m.id); await run('DELETE FROM sessions WHERE member=?', m.id); } else if (b.act === 'unblock') await run('UPDATE members SET blocked=0 WHERE id=?', m.id); else if (b.act === 'admin' || b.act === 'member') await run('UPDATE members SET role=? WHERE id=?', b.act, m.id); return {}; },
  async mod() { return { pend: (await all("SELECT p.id,p.kind,p.body,p.img,p.at,p.anon,m.name,m.id member FROM posts p JOIN members m ON m.id=p.member WHERE p.status='pend' ORDER BY p.id")).map(p => ({ ...p, img: imgUrl(p.img) })), rep: (await Promise.all((await all('SELECT type,target id,count(*) n FROM reports GROUP BY type,target')).map(async r => ({ ...r, ...await one(`SELECT t.body,${r.type === 'post' ? 't.img' : "''"} img,t.at,m.name FROM ${r.type === 'post' ? 'posts' : 'comments'} t JOIN members m ON m.id=t.member WHERE t.id=?`, r.id) })))).filter(r => r.at).map(r => ({ ...r, img: imgUrl(r.img) })) }; },
  async modact(b) { const t = b.type === 'comment' ? 'comment' : 'post', id = +b.id || 0; if (b.act === 'ok') { if (t === 'post') await run("UPDATE posts SET status='ok' WHERE id=?", id); } else if (b.act === 'del') dropImgs((await run(`DELETE FROM ${t}s WHERE id=? RETURNING *`, id)).map(p => p.img)); else throw new Bad('Acción desconocida'); await run('DELETE FROM reports WHERE type=? AND target=?', t, id); await run("DELETE FROM reports WHERE (type='post' AND target NOT IN (SELECT id FROM posts)) OR (type='comment' AND target NOT IN (SELECT id FROM comments))"); return {}; },
  async save(b) {
    const T = Object.hasOwn(TABLES, b.table) && TABLES[b.table]; if (!T) throw new Bad('Tabla desconocida'); const r = b.row || {}, v = {};
    for (const [k, t] of Object.entries(T)) v[k] = t === 'n' ? Math.trunc(+r[k]) || 0 : txt(r[k], t, k === 'title' ? 'el título' : '');
    for (const k of ['url', 'video']) if (v[k] && !isUrl(v[k])) throw new Bad('El enlace debe empezar por https://'); if (b.table === 'events' && !/^\d{4}-\d\d-\d\d$/.test(v.date)) throw new Bad('Falta la fecha.'); if (b.table === 'media' && !v.url) throw new Bad('Falta el enlace.');
    if (b.table === 'lessons' && !['espiritual', 'familiar', 'emocional', 'economica', 'fisica'].includes(v.area)) throw new Bad('Escoge un área.');
    const K = Object.keys(v); if (+r.id) { await run(`UPDATE ${b.table} SET ${K.map(k => k + '=?')} WHERE id=?`, ...Object.values(v), +r.id); return { id: +r.id }; }
    return { id: (await one(`INSERT INTO ${b.table}(${K}) VALUES(${K.map(() => '?')}) RETURNING id`, ...Object.values(v))).id };
  },
  async del(b) { if (!Object.hasOwn(TABLES, b.table)) throw new Bad('Tabla desconocida'); await run(`DELETE FROM ${b.table} WHERE id=?`, +b.id || 0); return {}; },
  async settings(b) {
    if (b.set) { const s = b.set; for (const k of ['whatsapp', 'video']) if (k in s) { const v = txt(s[k], 300); if (v && !isUrl(v)) throw new Bad('El enlace debe empezar por https://'); await set(k, v); }
      if ('review' in s) await set('review', s.review ? 1 : 0); if ('daily' in s) await set('daily', Math.min(1e5, Math.max(1, Math.trunc(+s.daily) || 200))); if ('mailName' in s) await set('mailName', txt(s.mailName, 60, 'el nombre del remitente')); for (const k of ['mailFrom', 'contact']) if (s[k]) await set(k, cleanMail(s[k])); if (s.mailKey) await set('mailKey', txt(s.mailKey, 300)); }
    return { whatsapp: await get('whatsapp'), video: await get('video'), review: await get('review') === '1', daily: +await get('daily'), mailName: await get('mailName'), mailFrom: await get('mailFrom'), contact: await get('contact'), hasKey: !!await mailKey(), ready: await mailReady() };
  },
  async camps() { return { ready: await mailReady(), sentToday: (await one("SELECT count(*) n FROM sends WHERE st='ok' AND at>=?", dayStart())).n, daily: +await get('daily'), aud: Object.fromEntries(await Promise.all(Object.keys(AUD).map(async a => [a, (await one('SELECT count(*) n FROM members m WHERE ' + audWhere(a))).n]))), camps: await all("SELECT c.*,(SELECT count(*) FROM sends WHERE camp=c.id) total,(SELECT count(*) FROM sends WHERE camp=c.id AND st='ok') ok,(SELECT count(*) FROM sends WHERE camp=c.id AND st='err') err FROM camps c ORDER BY id DESC LIMIT 100") }; },
  async camp(b, x) {
    if (['pause', 'resume', 'del'].includes(b.act)) { const id = +b.id || 0; if (b.act === 'del') await run('DELETE FROM camps WHERE id=?', id); else await run('UPDATE camps SET status=?,note=? WHERE id=? AND status=?', b.act === 'pause' ? 'pausada' : 'enviando', '', id, b.act === 'pause' ? 'enviando' : 'pausada'); return {}; }
    const c = { subject: txt(b.subject, 150, 'el asunto').replace(/[\r\n]+/g, ' '), body: txt(b.body, 10000, 'el mensaje'), btn: txt(b.btn, 40), url: txt(b.url, 400) }; if (c.url && !isUrl(c.url)) throw new Bad('El enlace del botón debe empezar por https://'); if (!c.btn !== !c.url) throw new Bad('El botón necesita texto y enlace.');
    if (!await mailReady()) throw new Bad('Primero conecta el correo en Ajustes.');
    if (b.act === 'test') { try { await mail(x.me.email, '[Prueba] ' + fill(c.subject, x.me), mailHtml(fill(c.body, x.me), { ...c, out: unsub(x.me) }), unsub(x.me)); } catch (e) { throw new Bad(e.message, 502); } return {}; }
    if (b.act !== 'send') throw new Bad('Acción desconocida'); if (!Object.hasOwn(AUD, b.aud)) throw new Bad('Escoge a quién se envía.'); const ids = await all('SELECT m.id FROM members m WHERE ' + audWhere(b.aud)); if (!ids.length) throw new Bad('No hay nadie en ese grupo todavía.');
    await sql.begin(async t => { const [{ id }] = await t.unsafe("INSERT INTO lyv.camps(subject,body,btn,url,aud,status,at) VALUES($1,$2,$3,$4,$5,'enviando',$6) RETURNING id", [c.subject, c.body, c.btn, c.url, b.aud, now()]); await t.unsafe("INSERT INTO lyv.sends(camp,member,st) SELECT $1::bigint,m.id,'pend' FROM lyv.members m WHERE m.id = ANY($2::bigint[])", [id, ids.map(m => m.id)]); }); bg(tick()); return { n: ids.length };
  }
};
ADMIN.contacts = async () => ({ rows: await all('SELECT c.*,m.name,m.email FROM contacts c JOIN members m ON m.id=c.member ORDER BY c.id DESC LIMIT 300') });
ADMIN.contactset = async b => { const id = +b.id || 0; if (b.status === 'del') await run('DELETE FROM contacts WHERE id=?', id); else if (['nueva', 'contactada', 'cerrada'].includes(b.status)) await run('UPDATE contacts SET status=? WHERE id=?', b.status, id); else throw new Bad('Acción desconocida'); return {}; };
ADMIN.export = async () => ({ rows: (await all('SELECT * FROM members ORDER BY id')).map(m => [m.name, m.email, new Date(m.created).toISOString().slice(0, 10), m.verified ? 'sí' : 'no', m.mail && !m.blocked ? 'sí' : 'no', m.src, m.city, m.region, PAIS(m.country), m.num || '']) });
// ---------- finanzas (solo administradores)
// tag de un movimiento: nombre del tipo, 'p:<bolsillo>' si es un reparto, 'd:<id>' si es un abono a una deuda.
const POCKETS = [['diezmo', 'Diezmo', 10, 0], ['boveda', 'Ahorro bóveda', 20, 1], ['operacion', 'Operación empresa', 55, 1], ['yepes', 'Familia Yepes', 5, 0], ['mondragon', 'Familia Mondragón', 5, 0], ['cs', 'Creando Sueños', 5, 0]].map(([id, name, pct, keep]) => ({ id, name, pct, keep: !!keep }));
const pockets = async () => { try { return JSON.parse(await get('fin_pockets')); } catch { return POCKETS; } };
const money = v => { v = Math.round(+v); if (!(v > 0 && v <= 1e12)) throw new Bad('Escribe un valor mayor que cero.'); return v; };
const goodDate = d => /^20\d\d-\d\d-\d\d$/.test(d || '') && new Date(d + 'T00:00:00Z').toJSON()?.slice(0, 10) === d;
const FIN = { mov: 'fin_mov', fixed: 'fin_fixed', debt: 'fin_debt' };
ADMIN.fin = async () => ({ today: today(), movs: await all('SELECT id,date,kind,amount,title,tag,note,who FROM fin_mov ORDER BY date DESC,id DESC'), fixed: await all('SELECT * FROM fin_fixed ORDER BY id'), debts: await all('SELECT * FROM fin_debt ORDER BY id'), pockets: await pockets() });
ADMIN.finsave = async (b, x) => {
  const r = b.row || {}, id = +r.id || 0;
  if (b.t === 'pockets') {
    const old = await pockets(), v = old.map(p => { const n = +r[p.id]; if (!(n >= 0 && n <= 100)) throw new Bad('Revisa los porcentajes.'); return { ...p, pct: n }; });
    if (Math.abs(v.reduce((a, p) => a + p.pct, 0) - 100) > .001) throw new Bad('Los porcentajes deben sumar 100.'); await set('fin_pockets', JSON.stringify(v)); return {};
  }
  if (!Object.hasOwn(FIN, b.t)) throw new Bad('Tabla desconocida');
  const v = { title: txt(r.title, 160, 'la descripción'), amount: money(r.amount) };
  if (b.t === 'debt') v.kind = r.kind === 'cobrar' ? 'cobrar' : 'debe';
  if (b.t === 'mov') {
    if (!goodDate(r.date)) throw new Bad('Revisa la fecha.');
    Object.assign(v, { date: r.date, kind: r.kind === 'in' ? 'in' : 'out', tag: txt(r.tag, 60), note: txt(r.note, 300) });
    const d = /^d:(\d+)$/.exec(v.tag); if (d) { const o = await one('SELECT kind FROM fin_debt WHERE id=?', +d[1]); if (!o) throw new Bad('Esa deuda ya no está.'); if ((o.kind === 'cobrar') !== (v.kind === 'in')) throw new Bad('Ese tipo no corresponde.'); }
    if (v.tag.startsWith('p:') && (v.kind !== 'out' || !(await pockets()).some(p => 'p:' + p.id === v.tag && !p.keep))) throw new Bad('Ese tipo no corresponde.');
    if (!id) Object.assign(v, { who: x.me.name, at: now() });
  }
  const K = Object.keys(v), T = FIN[b.t];
  if (id) { if (!await one(`UPDATE ${T} SET ${K.map(k => k + '=?')} WHERE id=? RETURNING id`, ...Object.values(v), id)) throw new Bad('Ya no está.', 404); return { id }; }
  return { id: (await one(`INSERT INTO ${T}(${K}) VALUES(${K.map(() => '?')}) RETURNING id`, ...Object.values(v))).id };
};
ADMIN.findel = async b => {
  if (!Object.hasOwn(FIN, b.t)) throw new Bad('Tabla desconocida'); const id = +b.id || 0;
  if (b.t === 'debt' && await one('SELECT 1 x FROM fin_mov WHERE tag=?', 'd:' + id)) throw new Bad('Esta deuda tiene abonos registrados. Borra primero esos movimientos.');
  await run(`DELETE FROM ${FIN[b.t]} WHERE id=?`, id); return {};
};
// ---------- test: eventos y Modo video (el promedio de un evento solo sale desde 5 personas)
const pct5 = s => { if (!Array.isArray(s) || s.length !== 5 || !s.every(v => Number.isInteger(v) && v >= 0 && v <= 100)) throw new Bad('Falta el resultado.'); return JSON.stringify(s); };
ADMIN.tvid = async () => ({ evs: (await all("SELECT ev,count(*) n,count(member) reg,round(avg(s0))::int s0,round(avg(s1))::int s1,round(avg(s2))::int s2,round(avg(s3))::int s3,round(avg(s4))::int s4 FROM (SELECT DISTINCT ON (coalesce(member,-id),ev) * FROM tests WHERE v=2 ORDER BY coalesce(member,-id),ev,id DESC) t GROUP BY ev ORDER BY max(id) DESC")).map(e => ({ ev: e.ev, n: e.n, reg: e.reg, s: e.n >= 5 ? [e.s0, e.s1, e.s2, e.s3, e.s4] : null })), rows: (await all('SELECT * FROM tvid ORDER BY id DESC LIMIT 300')).map(r => ({ ...r, s: JSON.parse(r.s), s2: r.s2 ? JSON.parse(r.s2) : null })) });
ADMIN.tvidsave = async b => { const p = b.pred; if (p != null && !(Number.isInteger(p) && p >= 0 && p <= 100)) throw new Bad('El porcentaje va de 0 a 100.'); await run('INSERT INTO tvid(at,name,pred,rel,grp,s,s2) VALUES(?,?,?,?,?,?,?)', now(), txt(b.name, 60, 'el nombre'), p ?? null, txt(b.rel, 60), txt(b.grp, 60), pct5(b.s), b.s2 ? pct5(b.s2) : null); return {}; };
ADMIN.tviddel = async b => { await run('DELETE FROM tvid WHERE id=?', +b.id || 0); return {}; };
// ---------- estrategia: semanas (w2027-01-04) y capítulos (s01). «at» evita que dos personas se pisen los cambios.
ADMIN.plan = async () => ({ today: today(), rows: (await all('SELECT k,v,at FROM plan ORDER BY k')).map(r => ({ k: r.k, at: r.at, v: JSON.parse(r.v) })) });
ADMIN.plansave = async b => {
  const k = String(b.k || ''), old = +b.at || 0, at = Math.max(now(), old + 1); if (!/^(w\d{4}-\d\d-\d\d|s\d\d)$/.test(k) || !b.v || typeof b.v !== 'object' || Array.isArray(b.v)) throw new Bad('Formato no válido');
  const v = JSON.stringify(b.v); if (v.length > 3e4) throw new Bad('Es demasiado texto para guardarlo aquí.');
  const r = old ? await one('UPDATE plan SET v=?,at=? WHERE k=? AND at=? RETURNING at', v, at, k, old) : await one('INSERT INTO plan(k,v,at) VALUES(?,?,?) ON CONFLICT(k) DO NOTHING RETURNING at', k, v, at);
  if (!r) throw new Bad('Alguien más acaba de cambiar esto. Ya te muestro lo último; intenta de nuevo.', 409); return { at };
};
// ---------- HTTP
const cors = o => ({ 'access-control-allow-origin': ORIGINS.includes(o) ? o : ORIGINS[0], vary: 'Origin', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-max-age': '86400', 'cache-control': 'no-store' });
Deno.serve(async req => {
  const o = req.headers.get('origin') || '', h = cors(o), json = (s, b) => new Response(JSON.stringify(b), { status: s, headers: { ...h, 'content-type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  try {
    await init(); const u = new URL(req.url), n = u.pathname.replace(/^(\/functions\/v1)?\/api\/?/, '');
    if (n === '' && req.method === 'GET') return json(200, { ok: true, lugar: true, num: (await one('SELECT coalesce(max(num),0) n FROM members')).n });
    if (req.method !== 'POST') throw new Bad('No encontrado', 404);
    if (n === 'baja') { const id = u.searchParams.get('m'); if (!/^\d{1,15}$/.test(id || '') || !okUnsub(id, u.searchParams.get('t'))) throw new Bad('Este enlace no es válido. Ábrelo directamente desde el correo.'); await run('UPDATE members SET mail=0 WHERE id=?', +id); return json(200, {}); }
    if (o && !ORIGINS.includes(o)) throw new Bad('Origen no permitido', 403);
    if (!/^application\/json/.test(req.headers.get('content-type') || '')) throw new Bad('Formato no permitido', 415);
    const raw = await req.text(); if (raw.length > (n === 'post' || n === 'avatar' ? 22e5 : 1e5)) throw new Bad('El mensaje es muy largo.', 413); let b; try { b = JSON.parse(raw || '{}'); } catch { throw new Bad('Formato no válido'); } if (!b || typeof b !== 'object') throw new Bad('Formato no válido');
    if (n === 'tick') { if (b.s !== sha('tick' + SECRET)) throw new Bad('Sin permiso', 403); bg(tick()); return json(200, {}); }
    const x = { ip: (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim(), me: await who(req) };
    const adm = n.startsWith('a/'), k = adm ? n.slice(2) : n, F = adm ? ADMIN : Object.hasOwn(PUBLIC, k) ? PUBLIC : MEMBER; if (!Object.hasOwn(F, k)) throw new Bad('No encontrado', 404);
    if (F !== PUBLIC && !x.me) throw new Bad('Vuelve a entrar.', 401); if (adm && x.me.role !== 'admin') throw new Bad('Sin permiso', 403);
    return json(200, await F[k](b, x));
  } catch (e) { const s = e instanceof Bad ? e.s : 500; if (s === 500) console.error(e); return json(s, { error: s === 500 ? 'Algo falló. Intenta de nuevo.' : e.message }); }
});
