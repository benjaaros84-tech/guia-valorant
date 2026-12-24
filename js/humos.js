/* Pizarra de humos de cada agente: los humos posibles del mapa se ponen y se quitan.
   Los puntos salen de MAPAS[mapa].humos y de MAS_HUMOS (datos-humos.js) */
const HUMO = { Omen: 'E', Clove: 'E', Astra: 'E', Harbor: 'E', Viper: 'Q', Miks: 'E', Brimstone: 'E' };
/* cuántos puede tener listos a la vez; sin dato, no se avisa */
const CARGAS = { Omen: 2, Clove: 2, Harbor: 1, Viper: 1, Brimstone: 3 };
const mapasHumo = () => [...ROTACION, ...FUERA.filter(m => MAS_HUMOS[m])];
const setsHumo = m => [...(MAPAS[m]?.humos || []), ...(MAS_HUMOS[m] || [])];

function pintarHumos(c, A, [m0, z0] = []) {
  let m = mapasHumo().includes(m0) ? m0 : ROTACION[0], bando = 'atk', zona = ZONAS.some(z => z[0] === z0) ? z0 : '', puestos, libres, sets, M, vistos = new Set();
  const h = hab(A.n, HUMO[A.n]);
  const grupo = l => l.map(x => `<button type="button" data-hm="${x}">${x}</button>`).join('');
  c.innerHTML = `<div class="filtros"><div class="filtro"><span id="fh-m">Mapa</span><div role="group" aria-labelledby="fh-m">${grupo(ROTACION)}</div></div>
      <div class="filtro"><span id="fh-f">Fuera de rotación</span><div role="group" aria-labelledby="fh-f">${grupo(mapasHumo().filter(x => !ROTACION.includes(x)))}</div></div>
      <div class="filtro z"><span id="fh-z">Zona</span><div role="group" aria-labelledby="fh-z" id="zonas-h"></div></div>
      <div class="filtro s"><span id="fh-b">Bando</span><div role="group" aria-labelledby="fh-b"><button type="button" data-hb="atk">Ataque</button><button type="button" data-hb="def">Defensa</button></div></div></div>
    <div class="uso humos"><div><div class="lienzo" id="tab-h"></div><p class="nota">Pulsa un humo para ponerlo o quitarlo. Pulsa un lugar vacío del mapa para agregar el tuyo.</p></div>
    <div><p class="cuenta-h" role="status"></p><div class="acciones"><button type="button" class="btn principal" data-ha="coach">Llevar al Coach</button><button type="button" class="btn" data-ha="limpiar">Quitar todos</button></div><div id="sets-h"></div></div></div>`;
  const todos = () => sets.flatMap(s => s.p);
  const pon = s => { puestos = new Set(s ? s.p.map(p => p.i) : []); libres = []; };
  /* solo se abre el humo recién puesto; los que ya estaban no se vuelven a animar */
  let orden, ahora;
  const circulo = (x, y, on, attr, n, t) => `<g class="h-pos ${on ? 'on' : ''}${on && ahora.add(x + ',' + y) && !vistos.has(x + ',' + y) ? ` nace" style="--i:${orden++}` : ''}" ${attr}><title>${esc(t)}</title><circle cx="${x}" cy="${y}" r="3.6"/>${on && h?.i ? `<image href="${h.i}" x="${x - 1.6}" y="${y - 1.6}" width="3.2" height="3.2"/>` : ''}${n ? `<g class="num"><circle cx="${x + 2.7}" cy="${y - 2.7}" r="1.5"/><text x="${x + 2.7}" y="${y - 2.7}">${n}</text></g>` : ''}</g>`;
  const pinta = () => {
    orden = 0; ahora = new Set();
    M.capa('humos').innerHTML = todos().map(p => circulo(p.x, p.y, puestos.has(p.i), `data-hp="${p.i}"`, p.i + 1, p.n)).join('') + libres.map((p, i) => circulo(p[0], p[1], true, `data-hl="${i}"`, '', 'Humo tuyo')).join('');
    vistos = ahora;
    $$('[data-hm]', c).forEach(b => b.setAttribute('aria-pressed', b.dataset.hm === m));
    $$('[data-hb]', c).forEach(b => b.setAttribute('aria-pressed', b.dataset.hb === bando));
    $('#sets-h', c).innerHTML = sets.map((s, i) => `<section class="set-h"><header><h3>${esc(s.n)}</h3><button type="button" class="btn" data-hs="${i}">Poner ${s.p.length > 1 ? 'los ' + s.p.length : 'este'}</button></header><p>${esc(s.d)}</p><div role="group" aria-label="Humos: ${esc(s.n)}">${s.p.map(p => `<button type="button" data-hp="${p.i}" aria-pressed="${puestos.has(p.i)}"><b>${p.i + 1}</b>${esc(p.n)}</button>`).join('')}</div></section>`).join('');
    const n = puestos.size + libres.length, k = CARGAS[A.n];
    $('.cuenta-h', c).textContent = (n ? `${n} de ${todos().length} humos puestos.` : `${todos().length} ${todos().length === 1 ? 'humo posible' : 'humos posibles'} en ${m}. Ninguno puesto.`) + (k && n > k ? ` ${A.n} tiene ${k} a la vez: elige los más urgentes o reparte el resto con otro controlador.` : '');
    if (libres.length) $('.cuenta-h', c).textContent = $('.cuenta-h', c).textContent.replace(/^\d+ de \d+ humos puestos/, `${n} ${n === 1 ? 'humo puesto' : 'humos puestos'}, ${libres.length} ${libres.length === 1 ? 'tuyo' : 'tuyos'}`);
    $$('[data-ha]', c).forEach(b => b.disabled = !n);
  };
  const carga = () => {
    let i = 0;
    const del = setsHumo(m).filter(s => s.l === bando).map(s => ({ ...s, p: s.p.map(([x, y, n]) => ({ x, y, n, z: zonaHumo(m, s.n, n) })) })), cuantos = z => del.flatMap(s => s.p).filter(p => !z || p.z === z).length;
    if (zona && !cuantos(zona)) zona = '';
    $('#zonas-h', c).innerHTML = [['', 'Todas'], ...ZONAS].filter(([z]) => cuantos(z)).map(([z, n]) => `<button type="button" class="${z && 'z-' + z}" data-hz="${z}" aria-pressed="${z === zona}">${n}<small>${cuantos(z)}</small></button>`).join('');
    sets = del.map(s => ({ ...s, p: s.p.filter(p => !zona || p.z === zona).map(p => ({ ...p, i: i++ })) })).filter(s => s.p.length);
    vistos = new Set(); pon(sets[0]); M = crearMapa($('#tab-h', c), m, { nombres: true }); pinta();
  };
  c.onclick = e => {
    const b = e.target.closest('[data-hm],[data-hb],[data-hz],[data-hs],[data-hp],[data-hl],[data-ha]'), d = b?.dataset;
    if (!b) { if (e.target.closest('#tab-h svg')) { libres.push(M.punto(e)); pinta(); } return; }
    if (d.hm) { m = d.hm; carga(); }
    else if (d.hb) { bando = d.hb; carga(); }
    else if (d.hz !== undefined) { zona = d.hz; carga(); $(`[data-hz="${zona}"]`, c).focus({ preventScroll: true }); }
    else if (d.hs) { pon(sets[+d.hs]); pinta(); }
    else if (d.hp) { const i = +d.hp; if (puestos.has(i)) puestos.delete(i); else puestos.add(i); pinta(); }
    else if (d.hl) { libres.splice(+d.hl, 1); pinta(); }
    else if (d.ha === 'limpiar') { pon(); pinta(); }
    else return alCoach();
    /* el panel se vuelve a dibujar: se conserva el foco del teclado */
    const v = ['hs', 'hp'].find(x => d[x]);
    if (v && b.closest('#sets-h')) $(`#sets-h [data-${v}="${d[v]}"]`, c)?.focus({ preventScroll: true });
  };
  const alCoach = () => {
    const antes = Coach.valida(leer('borrador'));
    if (antes?.cuadros.some(q => q.f.length || q.s.length) && !confirm('En la pizarra del Coach ya hay una jugada. ¿Quieres reemplazarla por estos humos?')) return;
    const p = [...todos().filter(x => puestos.has(x.i)).map(x => [x.x, x.y]), ...libres];
    Coach.P = { m, n: `Humos de ${A.n}`, c: 0, cuadros: [{ f: [], s: p.map(q => ({ t: 'hab', a: A.n, k: HUMO[A.n], b: 'a', f: 'h', p: [q] })), nota: '' }] };
    Coach.guardarBorrador(); location.hash = '#/coach/pizarra';
  };
  carga();
}
