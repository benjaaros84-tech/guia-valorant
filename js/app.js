const SECCIONES = { agentes: ['Agentes', VistaAgentes], lineups: ['Lineups', VistaLineups], mapas: ['Mapas', VistaMapas], jugar: ['Cómo jugar', VistaGuia], coach: ['Coach', Coach] };
let activa = null, anterior = '';
function navegar() {
  const [s, ...resto] = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return ''; } });
  const k = SECCIONES[s] ? s : 'agentes', [n, vista] = SECCIONES[k];
  activa?.desmontar?.(); activa = vista;
  $('#nav').innerHTML = Object.entries(SECCIONES).map(([c, [t]]) => `<a href="#/${c}" ${c === k ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  document.title = `${n}${resto[0] ? ': ' + resto[0] : ''} · Guía Valorant`;
  const caja = document.createElement('div'); caja.className = 'vista ' + k;
  $('#vista').replaceChildren(caja);
  vista.montar(caja, resto);
  const lugar = k + (k === 'agentes' ? resto[0] || '' : '');
  if (lugar !== anterior) scrollTo(0, 0);
  anterior = lugar;
}
async function iniciar() {
  $('#vista').innerHTML = '<div class="cargando" role="status"><i></i><i></i><span>Cargando mapas y agentes</span></div>';
  try { await cargarJuego(); addEventListener('hashchange', navegar); navegar(); }
  catch (e) {
    console.error(e);
    $('#vista').innerHTML = '<div class="aviso-caja ancho"><h2>No se pudieron cargar los mapas</h2><p>La app descarga imágenes y datos de valorant-api.com. Revisa tu conexión y vuelve a intentar.</p><button class="btn principal" id="re">Reintentar</button></div>';
    $('#re').onclick = iniciar;
  }
}
/* Buscador */
{
  const q = $('#q'), r = $('#res-q'); let sel = -1;
  const cierra = () => { r.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); sel = -1; };
  const busca = () => {
    const p = consulta(q.value); if (!p.length) return cierra();
    const va = t => coincide(p, t), pz = partirZona(p), clips = buscarClips(clipsDe('').filter(c => c.t), q.value).l, u = encodeURIComponent, A = Object.values(J.agentes);
    const l = [...A.filter(a => va(a.n)).map(a => ['#/agentes/' + u(a.n), a.cara, a.n, a.rol]),
      ...ROTACION.filter(va).map(m => ['#/mapas/' + m, J.mapas[m].foto, m, 'Mapa']),
      ...FUERA.filter(va).map(m => ['#/lineups/' + m, J.mapas[m].foto, m, 'Lineups, fuera de rotación']),
      ...A.flatMap(a => a.hab.filter(h => va(h.n + ' ' + a.n)).map(h => ['#/agentes/' + u(a.n) + '/habilidades', h.i, h.n, a.n + ', ' + h.k])).filter(x => !va(x[3].split(',')[0])),
      ...Object.keys(PLAN).flatMap(a => Object.entries(SITIOS).flatMap(([m, o]) => Object.keys(o).map(s => [a, m, s]))).filter(([a, m, s]) => va(`setup ${a} ${m} sitio ${s}`) && /set/.test(plano(q.value))).map(([a, m, s]) => [`#/agentes/${a}/setups/${m}/${s}`, cara(a), `Setup en ${m}, sitio ${s}`, a]),
      ...(/hum|smok/i.test(q.value) ? Object.keys(HUMO).flatMap(a => mapasHumo().map(m => [a, m])).filter(([a, m]) => coincide(pz.resto, `humos ${a} ${m}`) && (!pz.z || setsHumo(m).some(x => x.p.some(y => zonaHumo(m, x.n, y[2]) === pz.z)))).map(([a, m]) => [`#/agentes/${a}/humos/${m}${pz.z ? '/' + pz.z : ''}`, cara(a), `Humos en ${m}${pz.z ? ', ' + (pz.z === 'Mid' ? 'medio' : 'zona ' + pz.z) : ''}`, a + ', pizarra']).slice(0, 4) : []),
      ...clips.map(c => [c, cara(c.a), c.n, c.a + ', ' + c.m])].slice(0, 8);
    if (clips.length > 1) l.push(['#/lineups/todos/' + u(q.value.trim()), cara(clips[0].a), `Ver los ${clips.length} clips`, 'Con filtros']);
    this_l = l; sel = -1; q.removeAttribute('aria-activedescendant');
    r.innerHTML = l.map((x, i) => `<button type="button" role="option" id="op${i}" tabindex="-1" data-i="${i}" aria-selected="false"><img src="${esc(x[1])}" alt=""><span><b>${esc(x[2])}</b>${esc(x[3])}</span></button>`).join('') || '<p>Sin resultados. Prueba con un agente, un mapa o una habilidad.</p>';
    r.hidden = false; q.setAttribute('aria-expanded', 'true');
  };
  let this_l = [];
  const ir = i => { const x = this_l[i]; if (!x) return; q.value = ''; cierra(); q.blur(); typeof x[0] === 'string' ? location.hash = x[0] : verClip([x[0]], 0); };
  q.oninput = q.onfocus = busca;
  q.onkeydown = e => {
    if (e.key === 'Escape') return cierra();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = this_l.length; if (!n || r.hidden) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; $$('[data-i]', r).forEach((b, i) => b.setAttribute('aria-selected', i === sel)); q.setAttribute('aria-activedescendant', 'op' + sel); }
  };
  q.form.onsubmit = e => { e.preventDefault(); if (!r.hidden) ir(Math.max(0, sel)); };
  r.onmousedown = e => e.preventDefault();
  r.onclick = e => { const b = e.target.closest('[data-i]'); if (b) ir(+b.dataset.i); };
  q.onblur = cierra;
}
iniciar();
