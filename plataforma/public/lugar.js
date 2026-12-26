// Buscador de ciudad. Datos: GeoNames (CC BY 4.0), en ciudades.json.
const paisTxt = (() => { let d; try { d = new Intl.DisplayNames('es', { type: 'region' }); } catch {} return c => { try { return c ? d.of(c) : ''; } catch { return c; } }; })();
const lugarTxt = p => [p.city, paisTxt(p.country)].filter(Boolean).join(', ');
const lisa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const PAISES = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PR PS PT PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TR TT TW TZ UA UG US UY UZ VC VE VN YE ZA ZM ZW'.split(' ');
let ciudades;
const cargaCiudades = () => ciudades ??= fetch('ciudades.json?v=1').then(r => { if (!r.ok) throw 0; return r.json(); }).then(o => Object.entries(o).flatMap(([p, [R, C]]) => { const t = lisa(paisTxt(p)); return C.split(';').map(x => { const [city, i, n] = x.split('|'); return { city, region: R[i], country: p, k: lisa(city), k2: city === 'Nueva York' ? 'new york' : lisa(city).replace(/^ciudad de /, ''), f: ' ' + lisa(city + ' ' + R[i]) + ' ' + t, n: +n + ('BR US'.includes(p) || !'CO MX GT SV HN NI CR PA CU DO PR VE EC PE BO PY CL AR UY ES'.includes(p) ? 0 : 2) }; }); })).catch(e => { ciudades = null; throw e; });
function buscaCiudad(L, q) {
  q = lisa(q); if (q.length < 2) return []; const w = q.split(' '), o = [];
  for (const c of L) { const s = c.k === q || c.k2 === q ? 40 : c.k.startsWith(q) || c.k2.startsWith(q) ? 20 : (' ' + c.k).includes(' ' + w[0]) && w.every(x => c.f.includes(' ' + x)) ? 10 : 0; if (s) o.push([s === 40 ? 24 + c.n : s + c.n, c]); }
  return o.sort((a, b) => b[0] - a[0]).slice(0, 5).map(x => x[1]);
}
// Pinta el buscador dentro de "el". Devuelve una función que entrega { city, region, country } o avisa qué falta.
function campoLugar(el, val, ayuda) {
  let sel = val?.city ? val : null, mano = false, list = [], cur = -1;
  const hint = `<p class="mute sm" id="lgh" style="margin:6px 0 0">${ayuda}</p>`;
  function draw() {
    if (mano) {
      el.innerHTML = `<label for="lgc">¿En qué ciudad vives?</label><input class="inp" id="lgc" maxlength="80" value="${esc(mano)}"><label for="lgp">País</label><select class="inp" id="lgp"><option value="">Escoge tu país</option>${PAISES.map(p => [p, paisTxt(p)]).sort((a, b) => a[1].localeCompare(b[1], 'es')).map(p => `<option value="${p[0]}">${esc(p[1])}</option>`).join('')}</select><button type="button" class="link" id="lgb">Volver a buscar</button>`;
      $('#lgb', el).onclick = () => { mano = false; draw(); $('#lg', el).focus(); }; return;
    }
    el.innerHTML = `<label for="lg">¿En qué ciudad vives?</label><div class="lgw"><input class="inp" id="lg" role="combobox" aria-expanded="false" aria-controls="lgl" aria-autocomplete="list" aria-describedby="lgh" autocomplete="off" spellcheck="false" placeholder="Busca tu ciudad" value="${esc(sel ? lugarTxt(sel) : '')}"><ul id="lgl" role="listbox" aria-label="Ciudades" hidden></ul></div>${hint}`;
    const i = $('#lg', el), u = $('#lgl', el); let turno = 0;
    const cierra = () => { u.hidden = true; i.setAttribute('aria-expanded', 'false'); i.removeAttribute('aria-activedescendant'); cur = -1; };
    const elige = n => { if (n < list.length) { sel = list[n]; i.value = lugarTxt(sel); cierra(); } else { mano = i.value.trim(); draw(); $('#lgp', el).focus(); } };
    const marca = n => { cur = n; [...u.children].forEach((li, j) => li.setAttribute('aria-selected', j === n)); if (n >= 0) { i.setAttribute('aria-activedescendant', 'lg' + n); u.children[n].scrollIntoView({ block: 'nearest' }); } };
    const pinta = async () => {
      const t = ++turno, q = i.value; if (lisa(q).length < 2) return cierra(); let L; try { L = await cargaCiudades(); } catch { L = []; } if (t !== turno || sel || !i.isConnected) return;
      list = buscaCiudad(L, q); u.innerHTML = list.map((c, n) => `<li role="option" id="lg${n}" data-n="${n}"><b>${esc(c.city)}</b><small>${esc([c.region !== c.city ? c.region : '', paisTxt(c.country)].filter(Boolean).join(', '))}</small></li>`).join('') + `<li role="option" id="lg${list.length}" data-n="${list.length}" class="no">Mi ciudad no aparece</li>`; u.hidden = false; i.setAttribute('aria-expanded', 'true'); marca(list.length ? 0 : -1);
    };
    i.onfocus = () => { cargaCiudades().catch(() => {}); if (sel) i.select(); }; i.oninput = () => { sel = null; pinta(); };
    i.onkeydown = e => { if (u.hidden) return; const n = u.children.length; if (e.key === 'ArrowDown') { e.preventDefault(); marca((cur + 1) % n); } else if (e.key === 'ArrowUp') { e.preventDefault(); marca((cur - 1 + n) % n); } else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); elige(cur); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cierra(); } };
    i.onblur = () => setTimeout(cierra, 150); u.onpointerdown = e => e.preventDefault(); u.onclick = e => { const li = e.target.closest('li'); if (li) { e.stopPropagation(); elige(+li.dataset.n); } };
  }
  draw();
  return () => {
    if (mano) { const city = $('#lgc', el).value.trim(), country = $('#lgp', el).value; if (!city) { $('#lgc', el).focus(); throw new Error('Escribe tu ciudad.'); } if (!country) { $('#lgp', el).focus(); throw new Error('Escoge tu país.'); } return { city, region: '', country }; }
    if (!sel) { $('#lg', el).focus(); throw new Error($('#lg', el).value.trim() ? 'Escoge tu ciudad de la lista.' : 'Busca tu ciudad y escógela de la lista.'); } return { city: sel.city, region: sel.region || '', country: sel.country };
  };
}
const AYUDA_LUGAR = 'Es para conectarte con más Portadores cerca de ti. Tu ciudad se verá junto a tu nombre en la comunidad.';
