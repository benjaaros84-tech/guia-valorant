/* Portada (elegir agente) y ficha del agente */
const INICIO = { Sage: 'Coloca C en la entrada y frena con Q. Usa E en quien vaya a volver a pelear.', Brimstone: 'Pon los tres humos con E desde un lugar seguro y guarda Q para cuando intenten desactivar.', Killjoy: 'Deja E vigilando un acceso y esconde C donde vayan a plantar.', Reyna: 'Asómate justo después de lanzar C. Si ganas la pelea, cúrate con Q o escapa con E.', Sova: 'Revela con E antes de entrar y revisa los rincones con C.' };
const teclas = t => esc(t).replace(/\b([QECX])\b/g, "<kbd>$1</kbd>");
const iconoRol = a => a.rolI ? `<span class="i-rol" style="--i:url('${a.rolI}')" aria-hidden="true"></span>` : '';
const ordenados = () => Object.values(J.agentes).sort((a, b) => a.n.localeCompare(b.n));
const escena = a => `<div class="escena" style="--c:#${esc(a.col || '20303c')};--c2:#${esc(a.col2 || '0f1923')}" aria-hidden="true">${a.fondo ? `<img class="letras" src="${a.fondo}" alt="">` : ''}<img class="cuerpo" src="${a.retrato || a.cara}" alt=""></div>`;

const VistaAgentes = {
  rol: 'Todos', des: 'Sage',
  montar(caja, [n, t, ...r]) {
    const A = J.agentes[n];
    A ? this.ficha(caja, A, t, r) : this.lista(caja);
  },
  lista(caja) {
    caja.innerHTML = `<section class="heroe" id="heroe"></section><section class="ancho"><h2 class="titulo">Elige un agente</h2><div class="roles-f" role="group" aria-label="Filtrar por rol"></div><div class="rejilla"></div></section>`;
    const heroe = cambia => {
      $('#heroe').classList.toggle('cambia', !!cambia);
      const a = J.agentes[this.des];
      $('#heroe').innerHTML = `${escena(a)}<div class="ancho"><div><p class="rol">${iconoRol(a)}${esc(a.rol)}</p><h1>${esc(a.n)}</h1><p class="consejo">${teclas(INICIO[a.n])}</p><a class="btn principal" href="#/agentes/${encodeURIComponent(a.n)}">Ver a ${esc(a.n)}</a>
        <div class="empezar"><h2>Buenos para empezar</h2><div role="group" aria-label="Agentes para empezar">${Object.keys(INICIO).map(x => `<button type="button" data-des="${x}" aria-pressed="${x === a.n}" aria-label="${x}"><img src="${cara(x)}" alt=""></button>`).join('')}</div></div></div></div>`;
    };
    const rejilla = () => {
      const T = ordenados(), R = Object.keys(ROLES);
      $('.roles-f', caja).innerHTML = [['Todos', T.length], ...R.map(r => [r, T.filter(a => a.rol === r).length])].map(([r, n]) => `<button type="button" class="btn" data-rol="${r}" aria-pressed="${r === this.rol}">${r === 'Todos' ? '' : iconoRol(T.find(a => a.rol === r))}${r}<small>${n}</small></button>`).join('');
      const g = $('.rejilla', caja), ve = r => this.rol === 'Todos' || r === this.rol;
      if (g.children.length) return reordena([...g.children], () => [...g.children].forEach(x => x.hidden = !ve(x.dataset.rl)));
      g.innerHTML = T.map(a => `<a class="carta" data-n="${esc(a.n)}" data-rl="${esc(a.rol)}" ${ve(a.rol) ? '' : 'hidden'} style="--c:#${esc(a.col || '20303c')}" href="#/agentes/${encodeURIComponent(a.n)}"><img loading="lazy" src="${a.retrato || a.cara}" alt=""><span>${esc(a.n)}</span>${iconoRol(a)}</a>`).join('');
    };
    caja.onclick = e => {
      const d = e.target.closest('[data-des]'), r = e.target.closest('[data-rol]');
      if (d) { if (d.dataset.des === this.des) return; this.des = d.dataset.des; heroe(true); $(`[data-des="${this.des}"]`).focus(); }
      if (r) { this.rol = r.dataset.rol; rejilla(); $(`[data-rol="${this.rol}"]`).focus(); }
    };
    heroe(); rejilla();
    /* deja listos los retratos para que el cambio no parpadee */
    Object.keys(INICIO).forEach(n => { new Image().src = J.agentes[n].retrato; });
  },

  tabs: [['resumen', 'Resumen'], ['habilidades', 'Habilidades'], ['lineups', 'Lineups'], ['combos', 'Combos'], ['armas', 'Armas'], ['counters', 'Counters'], ['videos', 'Videos']],
  ficha(caja, A, t, r) {
    /* Cada agente muestra lo suyo: Setups en centinelas, Humos y One-ways en quienes tapan visión y Lineups en quienes lanzan proyectiles */
    const hay = (...t) => clipsTipo(A.n, ...t).length > 0;
    const con = hay('lineup'), suyas = [HUMO[A.n] && ['humos', 'Humos'], PLAN[A.n] && ['setups', 'Setups'], con && ['lineups', 'Lineups'], !con && ['lineups', 'Jugadas']].filter(Boolean);
    if (hay('oneway')) suyas.splice(1, 0, ['oneways', 'One-ways']);
    /* lo propio del agente va primero y es lo que se abre; sin lineups, los combos van dentro de Jugadas */
    const tabs = [...suyas, ...this.tabs.filter(x => x[0] !== 'lineups' && (con || x[0] !== 'combos'))];
    this.t = tabs.some(x => x[0] === t) ? t : t === 'combos' ? 'lineups' : tabs[0][0];
    const L = ordenados(), i = L.indexOf(A), url = x => '#/agentes/' + encodeURIComponent(x.n), ant = L.at(i - 1), sig = L[(i + 1) % L.length], fl = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    caja.innerHTML = `<section class="heroe de-ficha">${escena(A)}<div class="ancho"><nav class="vecinos" aria-label="Otros agentes"><a class="btn" href="${url(ant)}">${fl('m15 5-7 7 7 7')}${esc(ant.n)}</a><a class="btn" href="${url(sig)}">${esc(sig.n)}${fl('m9 5 7 7-7 7')}</a></nav>
      <div><p class="rol">${iconoRol(A)}${esc(A.rol)}</p><h1>${esc(A.n)}</h1><div class="fila-habs">${A.hab.map(h => `<a href="${url(A)}/habilidades"><img src="${h.i || ''}" alt=""><span>${esc(h.n)}</span><kbd>${h.k}</kbd></a>`).join('')}</div></div></div></section>
      <div class="ancho"><nav class="pestanas fija" aria-label="Secciones de ${esc(A.n)}">${tabs.map(([k, n]) => `<a href="${url(A)}/${k}" ${k === this.t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav><div id="hoja"></div></div>`;
    this[this.t]($('#hoja'), A, KIT[A.n], AGENTES[A.n], url(A), r);
    /* abre la pestaña activa a la vista en pantallas angostas */
    const act = $('.pestanas [aria-current]', caja); act.parentNode.scrollLeft = act.offsetLeft - 24;
  },
  setups(c, A, K, G, u, r) {
    c.innerHTML = '<div id="plan"></div>' + (clipsTipo(A.n, 'setup').length ? '<section class="bloque"><h2>Clips de setups</h2><div id="exp"></div></section>' : '');
    pintarSetups($('#plan'), A, r);
    if ($('#exp')) new Explorador($('#exp'), { agente: A.n, tipos: ['setup'] });
  },
  oneways(c, A) {
    c.innerHTML = '<p class="idea">Un one-way te deja ver los pies del rival antes de que te vea. Si el rival se agacha o se acerca mucho, deja de servir.</p><div id="exp"></div>';
    new Explorador($('#exp'), { agente: A.n, tipos: ['oneway'] });
  },
  humos(c, A, K, G, u, r) {
    const muros = clipsTipo(A.n, 'muro').length;
    c.innerHTML = '<div id="piz"></div>' + (muros ? '<section class="bloque"><h2>Clips de muros</h2><div id="exp"></div></section>' : '');
    pintarHumos($('#piz'), A, r);
    if (muros) new Explorador($('#exp'), { agente: A.n, tipos: ['muro'] });
  },
  arma: n => { const a = J.armas?.[n]; return `<figure class="arma">${a ? `<img src="${a.i}" alt="">` : ''}<figcaption><b>${esc(n)}</b><span>${a ? (a.c ? a.c.toLocaleString('es-CL', { useGrouping: 'always' }) + ' créditos' : 'Gratis') : ''}</span></figcaption></figure>`; },
  resumen(c, A, K, G, u) {
    const vs = K.vs, uno = [];
    /* la muestra enseña lo que más usa este agente */
    const [pest, tit, todos] = [['lineups', 'Lineups', clipsTipo(A.n, 'lineup')], ['oneways', 'One-ways', clipsTipo(A.n, 'oneway')], ['setups', 'Setups', clipsTipo(A.n, 'setup')]].sort((a, b) => b[2].length - a[2].length)[0];
    /* muestra: un clip por mapa, con los clips cortos primero */
    [...todos].sort((a, b) => (a.f > 0) - (b.f > 0)).forEach(x => { if (uno.length < 3 && !uno.some(y => y.m === x.m)) uno.push(x); });
    const clips = [...uno, ...todos.filter(x => !uno.includes(x))];
    c.innerHTML = `<div class="columnas"><div><h2>En combate</h2><p class="idea">${G.j}</p><div class="acciones">${['Q', 'E'].map(k => `<a class="btn con-icono" href="${u}/habilidades"><img src="${hab(A.n, k).i}" alt="">Ver ${k}</a>`).join('')}${PLAN[A.n] ? `<a class="btn principal" href="${u}/setups">Ver setups</a>` : ''}${HUMO[A.n] ? `<a class="btn principal" href="${u}/humos">Ver humos</a>` : ''}</div>
      <h2>Orden de compra</h2><div class="orden">${[...K.buy].map((k, i) => `<div><img src="${hab(A.n, k).i}" alt=""><span>${i + 1}.º <b>${k}</b></span></div>`).join('')}<div class="ulti"><img src="${hab(A.n, 'X').i}" alt=""><span>Definitiva <b>X</b></span></div></div><p>Prioridad: <b>${[...K.buy].join(' → ')}</b>. La X se carga con bajas, muertes y orbes.</p>
      <h2>Dificultad</h2><p>${['', 'Baja. Buena opción para aprender el juego.', 'Media. Pide coordinar tiempos con el equipo.', 'Alta. Conviene practicarlo en una partida personalizada antes de rankear.'][G.f]}</p></div>
      <div><header><h2>${clips.length ? tit : 'Jugadas'}</h2><a href="${u}/${clips.length ? pest : 'lineups'}">Ver ${clips.length > 3 ? 'los ' + clips.length : clips.length ? 'todos' : 'sus usos'}</a></header><div class="clips tres-c" id="muestra">${clips.slice(0, 3).map((x, i) => `<button type="button" class="clip" data-clip="${i}">${mini(x)}<b>${esc(x.n)}</b><span class="datos">${esc(x.m)}</span></button>`).join('') || '<p class="nota">${esc(A.n)} no necesita lineups. En Jugadas están sus usos en el mapa y sus combos.</p>'}</div>
      <header><h2>Armas</h2><a href="${u}/armas">Ver precios</a></header><div class="armas mini-a">${K.armas.map(this.arma).join('')}</div>
      <header><h2>Le cuesta contra</h2><a href="${u}/counters">Cómo jugarles</a></header><div class="contra">${vs.map(([n]) => `<a href="#/agentes/${encodeURIComponent(n)}"><img src="${cara(n)}" alt=""><b>${esc(n)}</b></a>`).join('')}</div></div></div>`;
    $('#muestra').onclick = e => { const b = e.target.closest('[data-clip]'); if (b) verClip(clips, +b.dataset.clip); };
  },
  habilidades(c, A, K, G) {
    c.innerHTML = `<div class="lista-h">${A.hab.map(h => { const cl = clipsDe(A.n).filter(x => x.k === h.k); return `<article><img src="${h.i || ''}" alt=""><div><h2>${esc(h.n)} <kbd>${h.k}</kbd></h2><p>${G[h.k]}</p><p class="oficial">${esc(h.d)}</p></div>${cl[0] ? `<button type="button" class="clip" data-k="${h.k}">${mini(cl[0])}<b>Verla en juego</b><span class="datos">${esc(cl[0].n)}, ${esc(cl[0].m)}</span></button>` : ''}</article>`; }).join('')}</div>`;
    c.onclick = e => { const b = e.target.closest('[data-k]'); if (b) verClip(clipsDe(A.n).filter(x => x.k === b.dataset.k), 0); };
  },
  lineups(c, A, K0) {
    const con = clipsTipo(A.n, 'lineup').length > 0;
    /* suma los lineups de referencia que ya estaban en Mapas */
    const K = { l: [...K0.l, ...Object.entries(MAPAS).flatMap(([m, D]) => D.lineups.filter(l => l.a === A.n).map(l => [m, l.k, l.l, l.n, ...l.de, ...l.a2, l.d]))] };
    const mapas = ROTACION.filter(m => K.l.some(l => l[0] === m)); let m = mapas[0], i = 0;
    c.innerHTML = `${con ? '<div id="exp"></div>' : `<p class="idea">${AGENTES[A.n].j}</p>`}
      <section class="bloque"><h2>Dónde usarla en el mapa</h2><div class="uso"><div class="lienzo" id="mini"></div><div><div class="pestanas" role="group" aria-label="Mapa">${mapas.map(x => `<button type="button" data-m="${x}">${x}</button>`).join('')}</div><div id="usos"></div><p class="nota">La flecha va desde donde la usas hasta el objetivo.${con ? ' Para la mira exacta, usa los clips.' : ''}</p><p><a class="btn" href="#" id="mio">Agregar ${con ? 'mi lineup' : 'mi jugada'}</a></p></div></div></section>${con ? '' : '<section class="bloque"><h2>Combos</h2><div id="combos"></div></section>'}`;
    if (!con) this.combos($('#combos', c), A, K0);
    const pinta = () => {
      const l = K.l.filter(x => x[0] === m), x = l[i], M = crearMapa($('#mini'), m);
      M.capa('extra').innerHTML = svgUtil([A.n, x[1], ...x.slice(4, 8)]); M.capa('fichas').innerHTML = svgFicha(A.n, x[4], x[5]);
      $$('[data-m]', c).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); $('#mio').href = `#/mapas/${m}/lineups`;
      $('#usos').innerHTML = `<div class="lista-lineups" role="group" aria-label="Usos en ${m}">${l.map((y, n) => `<button type="button" data-u="${n}" aria-pressed="${n === i}"><img class="hab" src="${hab(A.n, y[1])?.i || ''}" alt=""><span><b>${y[3]}</b><small>${bandoTxt(y[2])} · ${esc(hab(A.n, y[1])?.n || '')}</small></span></button>`).join('')}</div><p class="idea">${x[8]}</p>`;
    };
    c.onclick = e => { const b = e.target.closest('[data-m],[data-u]'); if (!b) return; if (b.dataset.m) { m = b.dataset.m; i = 0; } else i = +b.dataset.u; pinta(); if (b.dataset.u) $(`[data-u="${i}"]`, c).focus(); };
    if ($('#exp')) new Explorador($('#exp'), { agente: A.n, tipos: ['lineup'], alElegir: v => { if (mapas.includes(v)) { m = v; i = 0; pinta(); } } });
    pinta();
  },
  combos(c, A, K) {
    c.innerHTML = `<div class="combos">${K.co.map(([t, n, d]) => `<article><div class="cadena">${t.split(' ').map(k => `<span><img src="${hab(A.n, k)?.i || ''}" alt=""><kbd>${k}</kbd></span>`).join('<svg viewBox="0 0 24 24" aria-label="luego"><path d="m9 5 7 7-7 7"/></svg>')}</div><h2>${n}</h2><p>${d}</p></article>`).join('')}</div>`;
  },
  armas(c, A, K) {
    c.innerHTML = `<p class="idea">La primera es la compra ideal para su forma de jugar. Las otras sirven según el mapa o la economía.</p><div class="armas">${K.armas.map(this.arma).join('')}</div><p><a href="#/jugar/eco">Calcular qué comprar con tus créditos</a></p>`;
  },
  counters(c, A, K, G) {
    c.innerHTML = `<div class="columnas"><div><h2>Le cuesta contra</h2><div class="lista-vs">${K.vs.map(([n, d]) => `<a href="#/agentes/${encodeURIComponent(n)}"><img src="${cara(n)}" alt=""><span><b>${esc(n)}</b>${d}</span></a>`).join('')}</div></div><div><h2>Si está en el equipo rival</h2><p class="idea">${G.c}</p></div></div>`;
  },
  videos(c, A) {
    c.innerHTML = `<div class="videos">${VID_AGENTE[A.n].map(v => tarjetaVideo([v[0], v[1], AUTORES[v[0]]])).join('')}</div><p><a target="_blank" rel="noopener" href="${buscarYT(A.n + ' guia español 2026')}">Buscar más guías de ${esc(A.n)} en YouTube</a></p>`;
  }
};
