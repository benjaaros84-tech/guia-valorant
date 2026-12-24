/* Setups de centinelas: cada habilidad colocada en el minimapa, con fotogramas reales de los clips.
   Cada pieza: [tecla, forma, puntos, qué hacer]. Formas: punto [x,y], linea [x1,y1,x2,y2], mira [x,y,hacia x,hacia y] */
const medio = e => [(e[0] + e[2]) / 2, (e[1] + e[3]) / 2];
const cerca = e => [e[5], e[6]], hondo = e => [e[7], e[8]], pared = e => e.slice(0, 4);
const PLAN = {
  Cypher: (q, a, b) => ({ t: 'Sabes por dónde entran sin asomarte.', p: [
    ['C', 'linea', pared(a), `Cruza el primer cable de pared a pared en ${a[4]}. Si alguien lo toca, queda marcado y atado.`],
    ['C', 'linea', pared(b), `Pon el segundo en ${b[4]}, para que nadie llegue por tu espalda.`],
    ['Q', 'punto', cerca(a), `Deja la jaula justo detrás del cable de ${a[4]}. Actívala cuando el cable salte.`],
    ['E', 'mira', [q.c[0], q.c[1], ...medio(q.e[q.c[2]])], `Coloca la cámara en alto, mirando a ${q.e[q.c[2]][4]}.`]],
    v: 'Salta el cable, activas la jaula y disparas al rival marcado. Después cambia de posición.' }),
  Killjoy: (q, a, b) => ({ t: 'La torreta avisa, el Alarmabot debilita y la Nanoplaga remata.', p: [
    ['E', 'mira', [...hondo(a), ...medio(a)], `Torreta mirando a ${a[4]}. Te avisa y retrasa al primero que entre.`],
    ['Q', 'punto', cerca(b), `Alarmabot detrás de la entrada de ${b[4]}. Quien lo active recibe más daño.`],
    ['C', 'punto', cerca(a), `Primera Nanoplaga en la salida de ${a[4]}, para frenar el empuje.`],
    ['C', 'punto', q.p, 'Segunda Nanoplaga en la zona de planta. Guárdala para cuando intenten plantar.']],
    v: 'Cuando la torreta dispare, activa la primera Nanoplaga. No te alejes: tus aparatos se apagan si sales de su alcance.' }),
  Chamber: (q, a, b) => ({ t: 'Buscas la primera baja y te vas antes de que respondan.', p: [
    ['C', 'punto', cerca(b), `Trampa en ${b[4]}: cuida el lado que no estás mirando.`],
    ['E', 'punto', q.y, 'Rendezvous en un lugar cubierto del sitio. Es tu salida después de disparar.'],
    ['Q', 'mira', [...hondo(a), ...medio(a)], `Toma el duelo mirando a ${a[4]}, con el arma principal o con la Q si estás ahorrando.`]],
    v: 'Dispara una vez y teletranspórtate, aciertes o no. Si suena la trampa, gira hacia ese lado.' }),
  Sage: (q, a, b) => ({ t: 'Cierras una entrada y obligas al rival a usar la otra.', p: [
    ['C', 'linea', pared(a), `Muro de lado a lado en ${a[4]}. Colócalo al inicio, para que alcance a fortalecerse.`],
    ['Q', 'punto', medio(b), `Primer orbe de lentitud en ${b[4]}, apenas escuches pasos.`],
    ['Q', 'punto', cerca(a), `Guarda el segundo para ${a[4]}, si rompen el muro.`]],
    v: 'Escucha si golpean el muro: ahí sabes por dónde vienen. Gasta la E en quien todavía pueda pelear.' }),
  Deadlock: (q, a, b) => ({ t: 'Cierras el paso y castigas a quien haga ruido.', p: [
    ['Q', 'punto', cerca(b), `Un sensor en ${b[4]}. Salta si corren o disparan cerca.`],
    ['Q', 'punto', hondo(a), `Otro sensor más adentro de ${a[4]}, para quien logre pasar.`],
    ['C', 'punto', cerca(a), `Malla en la salida de ${a[4]}. Lánzala cuando empiece la entrada, no antes.`],
    ['E', 'punto', medio(a), 'GravNet delante de la malla: quienes queden trabados tendrán que agacharse.']],
    v: 'Primero la malla, luego la GravNet y recién ahí disparas. La X rinde más cuando la entrada está llena.' }),
  Vyse: (q, a, b) => ({ t: 'Dejas entrar a uno y lo separas del resto.', p: [
    ['Q', 'linea', pared(a), `Cortacaminos en ${a[4]}. El muro aparece detrás del primero que cruza.`],
    ['C', 'punto', cerca(a), 'Enredadera justo después del muro, donde quedará atrapado.'],
    ['C', 'punto', medio(b), `Otra Enredadera en ${b[4]}, para frenar el segundo acceso.`],
    ['E', 'mira', [...hondo(a), ...medio(a)], `Rosa Metálica en una pared que mire a ${a[4]}. Actívala cuando se levante el muro.`]],
    v: 'Muro, ceguera y disparo. Tienes unos segundos de ventaja contra un rival solo.' }),
  Veto: (q, a, b) => ({ t: 'Rompes la utilidad con la que quieren entrar.', p: [
    ['E', 'punto', hondo(a), `Interceptor a cubierto, cerca de ${a[4]}. Actívalo cuando empiecen a lanzar habilidades.`],
    ['Q', 'punto', cerca(b), `Correa en ${b[4]}: detiene a quien venga por el costado.`],
    ['C', 'punto', q.y, 'Atajo en un lugar cubierto del sitio, para salir después de pelear.']],
    v: 'Espera la primera habilidad rival y activa el Interceptor. Pelea, vuelve con el Atajo y repite.' })
};
const setupDe = (a, m, s) => { const q = SITIOS[m][s]; return { ...PLAN[a](q, q.e[0], q.e[1]), q }; };

/* Fotos: fotogramas de clips verticales, primero los del mismo sitio, luego los del mapa */
const CAMBIO = ['Bind', 'Lotus', 'Sunset', 'Abyss', 'Corrode'];
const FOTO = (id, n) => `https://i.ytimg.com/vi/${esc(id)}/oar${n}.jpg`;
function fotosDe(a, m, s) {
  const pon = ([M, S, id, c]) => ({ a, m: M, k: '', s: 'def', n: S ? `Setup del sitio ${S}` : `Setup en ${M}`, id, i: 0, f: 0, h: 1, c, p: CAMBIO.includes(M) ? '?' : '' });
  const l = FOTOS[a], sitio = l.filter(f => f[0] === m && f[1] === s), mapa = l.filter(f => f[0] === m && !f[1]);
  const aqui = [...sitio, ...mapa].slice(0, 3);
  return { l: (aqui.length ? aqui : l.filter(f => f[0] !== m).slice(0, 2)).map(pon), aqui: aqui.length > 0, exacto: sitio.length > 0 };
}

const svgPieza = (a, [k, f, p], n, z) => {
  const h = hab(a, k), [x, y] = f === 'linea' ? [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2] : p;
  const r = 2.1 * z, dx = f === 'mira' ? p[2] - p[0] : 0, dy = f === 'mira' ? p[3] - p[1] : 0, d = Math.hypot(dx, dy) || 1, u = Math.atan2(dy, dx), l = Math.min(d, 16 * z);
  const s = f === 'linea' ? -1 : 1; /* número a la izquierda en cables y muros, para que no lo tape la pieza de al lado */
  const cono = f === 'mira' ? `<path class="cono" d="M${x} ${y}L${x + Math.cos(u - .3) * l} ${y + Math.sin(u - .3) * l}A${l} ${l} 0 0 1 ${x + Math.cos(u + .3) * l} ${y + Math.sin(u + .3) * l}Z"/>` : '';
  const linea = f === 'linea' ? `<path class="cruce" stroke-width="${.9 * z}" d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}"/>` : '';
  return `<g class="pieza" data-p="${n}"><title>${n + 1}. ${esc(h?.n || k)}</title>${cono}${linea}<g transform="translate(${x} ${y})"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${.5 * z}" stroke-width="${.3 * z}"/><image href="${h?.i || ''}" x="${-r * .75}" y="${-r * .75}" width="${r * 1.5}" height="${r * 1.5}"/><circle cx="${r * s}" cy="${-r}" r="${1.35 * z}"/><text x="${r * s}" y="${-r}" font-size="${2 * z}">${n + 1}</text></g></g>`;
};

function pintarSetups(c, A, [m0, s0] = []) {
  let m = SITIOS[m0] ? m0 : ROTACION[0], s = SITIOS[m][s0] ? s0 : 'A', todo = false, vista = null;
  c.innerHTML = `<p class="idea">Elige el mapa y el sitio que te toca defender.</p><div class="filtros"><div class="filtro"><span id="fs-m">Mapa</span><div role="group" aria-labelledby="fs-m">${ROTACION.map(x => `<button type="button" data-sm="${x}">${x}</button>`).join('')}</div></div><div class="filtro"><span id="fs-s">Sitio</span><div role="group" aria-labelledby="fs-s" id="sitios"></div></div></div><div id="setup"></div>`;
  const pinta = () => {
    $$('[data-sm]', c).forEach(b => b.setAttribute('aria-pressed', b.dataset.sm === m));
    $('#sitios').innerHTML = Object.keys(SITIOS[m]).map(x => `<button type="button" data-ss="${x}" aria-pressed="${x === s}">Sitio ${x}</button>`).join('');
    const S = setupDe(A.n, m, s), F = fotosDe(A.n, m, s);
    $('#setup').innerHTML = `<div class="uso setup"><div><div class="lienzo" id="plano"></div><div class="acciones"><button type="button" class="btn" id="zoom">${todo ? 'Acercar al sitio' : 'Ver mapa completo'}</button></div></div>
      <div><h2>${esc(m)}, sitio ${s}</h2><p class="idea">${S.t}</p><ol class="piezas">${S.p.map((p, i) => `<li data-p="${i}"><img src="${hab(A.n, p[0])?.i || ''}" alt=""><div><b>${esc(hab(A.n, p[0])?.n || '')} <kbd>${p[0]}</kbd></b><p>${esc(p[3])}</p></div></li>`).join('')}</ol>
      <h3>Cuando ataquen</h3><p>${S.v}</p><h3>Ten en cuenta</h3><p>${S.q.n}</p></div></div>
      <section class="bloque"><h2>${F.aqui ? `Fotos del juego: ${esc(m)}${F.exacto ? `, sitio ${s}` : ''}` : `Fotos del juego: ${esc(A.n)} en otros mapas`}</h2>
      <p class="nota">${F.aqui ? 'Son de los clips de otros jugadores: su setup puede ser distinto al del plano. Pulsa una foto para ver cómo lo colocan.' : `No tengo fotos de ${esc(A.n)} defendiendo este sitio. Estas muestran cómo coloca sus habilidades en otros lugares.`}</p>
      <div class="tomas">${F.l.map((x, i) => `<article><div class="tira">${[1, 2, 3].map(n => `<button type="button" data-foto="${i}" aria-label="Ver clip: ${esc(x.n)}, ${esc(x.m)}, foto ${n}"><img loading="lazy" src="${FOTO(x.id, n)}" alt=""></button>`).join('')}</div><b>${esc(x.n)}</b><span class="datos">${esc(x.m)} · ${esc(x.c)}</span></article>`).join('')}</div></section>`;
    /* un fotograma que no exista se oculta, sin dejar un hueco roto */
    $$('.tira img', c).forEach(im => im.onerror = () => { const t = im.closest('.tira'); im.parentNode.remove(); if (!t.children.length) t.closest('article').remove(); });
    const M = crearMapa($('#plano'), m, { nombres: todo }), P = [...S.p.flatMap(p => p[1] === 'punto' ? [p[2]] : [p[2].slice(0, 2), p[2].slice(2)]), S.q.y, S.q.p], X = P.map(p => p[0]), Y = P.map(p => p[1]);
    const w = todo ? 100 : Math.min(100, Math.max(30, Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)) + 12)), z = todo ? 1 : w / 62;
    const ini = l => Math.max(0, Math.min(100 - w, (Math.max(...l) + Math.min(...l)) / 2 - w / 2));
    /* la cámara va del encuadre anterior al nuevo; en otro mapa parte del plano completo */
    const cuadro = [ini(X), ini(Y), w, w];
    encuadra(M.svg, vista?.m === m ? vista.c : [0, 0, 100, 100], cuadro); vista = { m, c: cuadro };
    M.svg.setAttribute('aria-label', `Plano de ${m}, sitio ${s}, con ${S.p.length} habilidades de ${A.n} numeradas`);
    M.capa('zonas').innerHTML = S.q.e.map(e => `<path class="entrada" stroke-width="${.5 * z}" d="M${e[0]} ${e[1]}L${e[2]} ${e[3]}"/>`).join('') + (todo ? '' : S.q.e.map(e => { const [x, y] = medio(e), dx = x - e[5], dy = y - e[6], d = Math.hypot(dx, dy) || 1; return `<text class="lugar" font-size="${1.9 * z}" style="font-size:${1.9 * z}px" x="${x + dx / d * 4.6 * z}" y="${y + dy / d * 4.6 * z}">${esc(e[4])}</text>`; }).join(''));
    if (!S.p.some(p => p[2][0] === S.q.y[0] && p[2][1] === S.q.y[1])) M.capa('fichas').innerHTML = `<g transform="translate(${S.q.y}) scale(${z}) translate(${S.q.y.map(v => -v)})">${svgFicha(A.n, ...S.q.y)}</g>`;
    M.capa('extra').innerHTML = S.p.map((p, i) => svgPieza(A.n, p, i, z)).join('');
    this_f = F;
  };
  let this_f;
  const marca = e => { const p = e.target.closest('[data-p]')?.dataset.p; $$('[data-p]', c).forEach(x => x.classList.toggle('viva', x.dataset.p === p)); };
  c.onmouseover = marca;
  c.onclick = e => {
    const b = e.target.closest('button'); if (!b) return marca(e);
    if (b.dataset.sm) { m = b.dataset.sm; if (!SITIOS[m][s]) s = 'A'; pinta(); b.focus(); }
    else if (b.dataset.ss) { s = b.dataset.ss; pinta(); $(`[data-ss="${s}"]`, c).focus(); }
    else if (b.id === 'zoom') { todo = !todo; pinta(); $('#zoom').focus(); }
    else if (b.dataset.foto) verClip(this_f.l, +b.dataset.foto);
  };
  pinta();
}
