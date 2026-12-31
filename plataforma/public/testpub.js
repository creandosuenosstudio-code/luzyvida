// Página del código QR: primero el test, después nombre y correo, y ahí el resultado y la comunidad de WhatsApp.
(() => {
  const root = $('#root'), ev = (new URLSearchParams(location.search).get('e') || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 50), src = ('test' + (ev ? ' / ' + ev : '')).slice(0, 80);
  root.innerHTML = '<main class="tpub"><a class="tl" href="./"><img src="img/logo.png" width="44" height="44" alt=""><span>Luz y Vida</span></a><div id="tb" class="tv"></div></main>';
  const box = $('#tb'); let st = tNuevo(), r = null, email = '';
  const ver = (wa, extra = '') => { box.innerHTML = `<div><h1>Este es tu resultado</h1>${extra}</div>${tResultado(tPuntos(r), null, wa)}`; $$('[data-sem]', box).forEach(b => { b.onclick = () => { try { localStorage.setItem('lyv-area', b.dataset.sem); } catch {} location.href = session.get() ? 'app.html' : './'; }; }); scrollTo(0, 0); };
  const guarda = async () => { await call('test', { r, ev }); const o = await call('boot'); ver(o.whatsapp, o.me.num ? `<p class="mute" style="margin:8px 0 0">${esc(o.me.name.split(' ')[0])}, eres el Portador número ${o.me.num}.</p>` : ''); };
  const inicio = () => {
    box.innerHTML = `<section class="tt tin"><h1>¿Cómo está tu salud como cristiano?</h1><p>Responde de manera honesta durante los próximos 3 minutos. Al final, el resultado te dirá cómo está tu salud como cristiano: espiritual, familiar, emocional, económica y física.</p><p><b>No respondas lo que deberías hacer, sino lo que de verdad haces.</b></p><button class="btn pri big" id="ya">Empezar el test</button><p class="mute sm">Al final te pedimos nombre y correo para darte tu resultado y unirte a la comunidad.</p></section>`;
    $('#ya').onclick = () => tPregunta(box, st, { fin: async v => { r = v; if (session.get()) return guarda(); datos(); } });
  };
  function datos() {
    box.innerHTML = `<section class="tt"><h1>Tu resultado está listo</h1><p class="mute">Dinos a dónde enviarte tu bienvenida y míralo de una vez. También recibes 3 guías de regalo.</p><form id="fd"><label for="n">Tu nombre</label><input class="inp" id="n" autocomplete="given-name" maxlength="60" placeholder="Puede ser solo el primero" required><label for="c">Tu correo</label><input class="inp" id="c" type="email" autocomplete="email" maxlength="200" value="${esc(email)}" required><label class="chk" style="margin-bottom:18px"><input type="checkbox" id="ac" required><span>Acepto la <a href="privacidad.html" target="_blank" rel="noopener">política de datos</a>, que guarden el resultado de mi test por área (fe, familia, emociones, dinero y salud) y recibir correos de Luz y Vida. Puedo darme de baja cuando quiera.</span></label><button class="btn pri big">Ver mi resultado</button></form><p class="mute sm" style="margin-top:14px">No guardamos lo que respondiste en cada pregunta, solo el porcentaje de cada área.</p></section>`; scrollTo(0, 0);
    $('#fd').onsubmit = e => { e.preventDefault(); email = $('#c').value.trim(); busy($('#fd .btn'), async () => { const o = await call('start', { email, name: $('#n').value, accept: $('#ac').checked, src }); if (o.token) { session.set(o.token); await guarda(); } else if (o.sent === false) ver(o.whatsapp, '<p class="mute" style="margin:8px 0 0">Ya eres Portador. Ahora no pudimos enviarte el código, así que este resultado no quedó guardado: repítelo después entrando a la plataforma.</p>'); else codigo(o.whatsapp); }); };
  }
  function codigo(wa) {
    box.innerHTML = `<section class="tt"><h1>Ya eres Portador</h1><p class="mute">Ese correo ya está registrado. Te enviamos un código de 6 números a <b>${esc(email)}</b> para guardar este resultado en tu cuenta.</p><form id="fk"><label for="k">Código</label><input class="inp code" id="k" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required><button class="btn pri big">Guardar y ver mi resultado</button></form><p class="row"><button class="link" id="sin">Verlo sin guardar</button><button class="link" id="otro">Usar otro correo</button></p></section>`; scrollTo(0, 0);
    $('#fk').onsubmit = e => { e.preventDefault(); busy($('#fk .btn'), async () => { const o = await call('verify', { email, code: $('#k').value }); session.set(o.token); await guarda(); }); };
    $('#sin').onclick = () => ver(wa); $('#otro').onclick = datos;
  }
  inicio();
})();
