// Página del código QR: el test y el resultado salen sin pedir datos. Después se invita a registrarse y a entrar a la comunidad de WhatsApp.
(() => {
  const root = $('#root'), ev = (new URLSearchParams(location.search).get('e') || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 50), src = ('test' + (ev ? ' / ' + ev : '')).slice(0, 80);
  root.innerHTML = '<main class="tpub"><a class="tl" href="./"><img src="img/logo.png" width="44" height="44" alt=""><span>Luz y Vida</span></a><div id="tb" class="tv"></div></main>';
  const box = $('#tb'), st = tNuevo(); let r = null, email = '', nombre = '', dentro = false;
  const ver = card => {
    box.innerHTML = `<h1>Este es tu resultado</h1>${tResultado(tPuntos(r), null, '', '<section class="pan tw" id="reg"></section>', r)}`; card(); scrollTo(0, 0);
    $$('[data-sem]', box).forEach(b => { b.onclick = () => { try { localStorage.setItem('lyv-area', b.dataset.sem); } catch {} if (dentro) location.href = 'app.html'; else { toast('Regístrate y te mostramos cómo empezar.'); $('#reg').scrollIntoView({ behavior: 'smooth', block: 'start' }); } }; });
  };
  const adentro = o => { dentro = true; $('#reg').innerHTML = `<h2>${esc(o.me.name.split(' ')[0])}, ya eres parte de la comunidad</h2><p class="mute">${o.me.num ? `Eres el Portador número ${o.me.num}. ` : ''}Falta un paso: entra al grupo, donde nos encontramos todas las semanas.</p>${o.whatsapp ? `<a class="btn pri big" href="${okUrl(o.whatsapp)}" target="_blank" rel="noopener">Entrar a la comunidad de WhatsApp</a>` : ''}<p style="margin:12px 0 0;text-align:center"><a class="link" href="app.html">Ver mis regalos y la ruta de los 5 pasos</a></p>`; };
  const anon = () => call('testanon', { r, ev }).catch(() => {}); // sin sesión, nombre ni correo
  const guarda = async () => { const o = await call('boot'); tGuarda(o.me.num, tPuntos(r)); return o; }; // solo en este dispositivo
  function registro() {
    $('#reg').innerHTML = `<h2>Sin importar tu resultado, aquí hay un lugar para ti</h2><p>Somos una comunidad que crece todas las semanas a través de la fe y la música.</p><p>Tu test es anónimo: inscribirte no tiene nada que ver con lo que respondiste, y nadie sabrá cuánto sacaste.</p><p><b>Inscríbete gratis como Portador de Luz y Vida.</b></p><form id="fd"><label for="n">Tu nombre</label><input class="inp" id="n" autocomplete="given-name" maxlength="60" value="${esc(nombre)}" required><label for="c">Tu correo</label><input class="inp" id="c" type="email" autocomplete="email" maxlength="200" value="${esc(email)}" required><label class="chk" style="margin-bottom:18px"><input type="checkbox" id="ac" required><span>Acepto la <a href="privacidad.html" target="_blank" rel="noopener">política de datos</a> y recibir correos de Luz y Vida. Puedo darme de baja cuando quiera.</span></label><button class="btn pri big">Quiero ser Portador</button></form>`;
    $('#fd').onsubmit = e => { e.preventDefault(); email = $('#c').value.trim(); nombre = $('#n').value; busy($('#fd .btn'), async () => { const o = await call('start', { email, name: nombre, accept: $('#ac').checked, src }); if (o.token) { session.set(o.token); adentro(await guarda()); } else codigo(o); $('#reg').scrollIntoView({ behavior: 'smooth', block: 'start' }); }); };
  }
  function codigo(o) {
    const wa = o.whatsapp ? `<a class="btn ${o.sent === false ? 'pri' : ''} big" href="${okUrl(o.whatsapp)}" target="_blank" rel="noopener">Entrar a la comunidad de WhatsApp</a>` : '';
    if (o.sent === false) { $('#reg').innerHTML = `<h2>Ya eres parte de la comunidad</h2><p class="mute">Ese correo ya estaba registrado. Entra al grupo, donde nos encontramos todas las semanas.</p>${wa}`; return; }
    $('#reg').innerHTML = `<h2>Ya eres parte de la comunidad</h2><p class="mute">Ese correo ya estaba registrado. Para entrar a tu cuenta, escribe el código de 6 números que enviamos a <b>${esc(email)}</b>.</p><form id="fk"><label for="k">Código</label><input class="inp code" id="k" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required><button class="btn pri big" style="margin-top:14px">Entrar a mi cuenta</button></form><p style="margin:14px 0">${wa}</p><button class="link" id="otro">Usar otro correo</button>`;
    $('#fk').onsubmit = e => { e.preventDefault(); busy($('#fk .btn'), async () => { const v = await call('verify', { email, code: $('#k').value }); session.set(v.token); adentro(await guarda()); }); }; $('#otro').onclick = registro;
  }
  box.innerHTML = '<section class="tt tin"><h1>¿Cómo está tu salud como cristiano?</h1><p>Responde de manera honesta durante los próximos 3 minutos. Al final, el resultado te dirá cómo está tu salud como cristiano: espiritual, familiar, emocional, económica y física.</p><p><b>No respondas lo que deberías hacer, sino lo que de verdad haces.</b> Es anónimo: nadie sabrá qué respondiste.</p><button class="btn pri big" id="ya">Empezar el test</button></section>';
  $('#ya').onclick = () => tPregunta(box, st, { fin: async v => {
    r = v; if (session.get()) { const o = await guarda(); anon(); return ver(() => adentro(o)); }
    ver(registro); anon();
  } });
})();
