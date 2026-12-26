const TYPO = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gnail.com': 'gmail.com', 'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com' };
function mountRegistro(onIn) {
  const root = $('#root'), track = (...a) => { try { window.fbq && fbq('track', ...a); } catch {} };
  let mode = 'start', email = '', last = null, warned = '', geo = false, lugar = null, donde = null, reto = -1;
  root.innerHTML = `<div class="reg"><div class="regvid"><header><h1>Seamos cristianos integrales. Únete a nuestra comunidad de <em>fe y música</em></h1><p>Somos Luz y Vida, una banda que camina contigo con canciones, enseñanzas y oración. Únete gratis y recibe 3 guías de regalo.</p></header><div class="vsl"><iframe id="vsl" src="https://player.vimeo.com/video/1220939175?autoplay=1&muted=1&loop=1&badge=0&autopause=0&playsinline=1" title="Mensaje de Luz y Vida" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></div></div><main class="regbox"><div id="rb"></div></main></div>`;
  // Mismo ritmo que tenía el video en la landing anterior (1,2x).
  const V = 'https://player.vimeo.com', say = (method, value) => $('#vsl')?.contentWindow?.postMessage(JSON.stringify({ method, value }), V);
  addEventListener('message', e => { if (e.origin !== V) return; let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch { return; } if (d?.event === 'ready') say('setPlaybackRate', 1.2); });
  const src = (() => { const q = new URLSearchParams(location.search); return ['utm_source', 'utm_campaign'].map(k => q.get(k)).filter(Boolean).join(' / ').slice(0, 80); })();
  // La ciudad se pide solo cuando el servidor ya la sabe guardar.
  const pideReto = () => { const el = $('#rt'); if (el && reto >= 0 && reto < 1000) el.innerHTML = `<b>Buscamos los primeros 1.000 Portadores.</b> Al registrarte recibes tu número.${reto >= 50 ? ` Ya vamos en ${reto}.` : ''}`; };
  const pideLugar = () => { const el = $('#lgx'); if (el && geo) lugar = campoLugar(el, donde, AYUDA_LUGAR); };
  fetch(API + '/').then(r => r.json()).then(o => { if (o.lugar) { geo = true; pideLugar(); } if ('num' in o) { reto = o.num; pideReto(); } }).catch(() => {});
  const nuevo = r => { try { if (r.isNew) localStorage.setItem('lyv-nuevo', '1'); } catch {} };
  function draw() {
    lugar = null;
    const b = $('#rb');
    if (mode === 'code') {
      b.innerHTML = `<h2>Revisa tu correo</h2><p class="lead">${last?.known ? 'Ya tienes cuenta con ese correo. ' : ''}Te enviamos un código de 6 números a <b>${esc(email)}</b>. ${last?.login ? 'Si no estás registrado con ese correo, no te llegará.' : ''}</p><form id="fc"><label for="code">Código</label><input class="inp code" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required><button class="btn pri big">Entrar</button></form><p class="alt">¿No llegó? Mira en spam o promociones.<br><button class="link" id="again">Enviar otro código</button> <button class="link" id="chg">Cambiar correo</button></p>`;
      $('#code').focus();
      $('#fc').onsubmit = e => { e.preventDefault(); busy($('#fc button'), async () => { const r = await call('verify', { email, code: $('#code').value }); if (r.token) session.set(r.token); nuevo(r); setTimeout(onIn, window.DEMO ? 0 : 350); }); };
      $('#again').onclick = e => busy(e.target, async () => { await call(last.login ? 'login' : 'start', last.b); toast('Te enviamos otro código.'); });
      $('#chg').onclick = () => { mode = last.login ? 'login' : 'start'; draw(); };
      return;
    }
    const st = mode === 'start';
    b.innerHTML = `<img class="rlogo" src="img/logo.png" width="52" height="52" alt="Luz y Vida Music"><h2>${st ? 'Hazte Portador de Luz y Vida' : 'Qué bueno verte otra vez'}</h2><p class="lead">${st ? 'Regístrate gratis y entra con tus 3 regalos.' : 'Escribe tu correo y te enviamos un código para entrar.'}</p>${st ? '<p id="rt"></p>' : ''}
<form id="fr">${st ? '<label for="name">Tu nombre</label><input class="inp" id="name" autocomplete="name" maxlength="60" required>' : ''}<label for="email">Tu correo</label><input class="inp" id="email" type="email" autocomplete="email" maxlength="200" value="${esc(email)}" required>
${st ? '<div id="lgx"></div><label class="chk"><input type="checkbox" id="accept" required><span>Acepto la <a href="privacidad.html" target="_blank" rel="noopener">política de datos</a> y recibir correos de Luz y Vida. Puedo darme de baja cuando quiera.</span></label>' : ''}<button class="btn pri big">${st ? 'Quiero ser Portador' : 'Enviarme el código'}</button></form>
<p class="alt">${st ? '¿Ya eres Portador?' : '¿Aún no te registras?'} <button class="link" id="sw">${st ? 'Entrar' : 'Crear mi cuenta gratis'}</button></p>
${st ? '<ul class="incl"><li><b>3 guías de regalo</b> Vida cristiana, finanzas y salud</li><li><b>La ruta de los 5 pasos</b> Enseñanzas cortas con retos</li><li><b>Comunidad</b> Oración, testimonios y grupo de WhatsApp</li><li><b>Nuestra música</b> Estrenos y Laboratorios de Vida</li></ul>' : ''}`;
    pideLugar(); pideReto();
    $('#sw').onclick = () => { email = $('#email').value; mode = st ? 'login' : 'start'; draw(); };
    $('#fr').onsubmit = e => { e.preventDefault(); email = $('#email').value.trim();
      const [u, d = ''] = email.toLowerCase().split('@'), fix = TYPO[d]; if (fix && warned !== email) { warned = email; $('#email').value = u + '@' + fix; toast('Corregimos tu correo a @' + fix + '. Revísalo y toca otra vez el botón.'); return; }
      busy($('#fr .btn'), async () => { if (st && lugar) donde = lugar(); last = { login: !st, b: st ? { email, name: $('#name').value, accept: $('#accept').checked, src, place: donde } : { email } }; const r = await call(st ? 'start' : 'login', last.b); if (r.token) { nuevo(r); session.set(r.token); track('Lead', { content_name: 'Registro Portadores' }); track('CompleteRegistration'); return setTimeout(onIn, window.DEMO ? 0 : 350); } last.known = !!r.code; mode = 'code'; draw(); }); };
  }
  draw();
}
