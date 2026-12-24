/* Sección Mapas: lectura, humos, jugadas, lineups, compos y videos sobre el mismo minimapa. */
const VistaMapas = {
  e: { m: 'Summit', tab: 'lectura', i: 0, paso: 0, zona: 0, nombres: true, quiz: null, nuevo: null },
  tabs: [['lectura', 'Lectura'], ['humos', 'Humos'], ['jugadas', 'Jugadas'], ['lineups', 'Lineups y setups'], ['compos', 'Compos'], ['videos', 'Videos']],
  montar(caja, [mapa, tab]) {
    const e = this.e;
    this.parar();
    if (MAPAS[mapa] && mapa !== e.m) Object.assign(e, { m: mapa, i: 0, zona: 0 });
    e.tab = this.tabs.some(t => t[0] === tab) ? tab : 'lectura';
    Object.assign(e, { i: 0, paso: 0, quiz: null, nuevo: null });
    const D = MAPAS[e.m];
    caja.innerHTML = `<div class="ambiente" aria-hidden="true"><img src="${J.mapas[e.m].splash}" alt=""></div>
      <div class="carrusel" role="group" aria-label="Elegir mapa">${ROTACION.map(n => `<a href="#/mapas/${n}/${e.tab}" ${n === e.m ? 'aria-current="true"' : ''}><img src="${J.mapas[n].foto}" alt=""><span>${n}</span></a>`).join('')}</div>
      <div class="mesa">
        <section class="tablero" aria-label="Minimapa">
          <div class="lienzo" id="lienzo"></div>
          <div class="pie-mapa"><label class="check"><input type="checkbox" id="verNombres" ${e.nombres ? 'checked' : ''}> Nombres de zonas</label><span class="zonas-ley">${ZONAS.filter(([z]) => J.mapas[e.m].sitios.some(s => s.r === z)).map(([z, n]) => `<span class="z-${z}">${n}</span>`).join('')}</span><span class="leyenda" id="leyenda"></span></div>
        </section>
        <section class="panel">
          <h1>${e.m}</h1><p class="idea">${D.idea}</p>
          <nav class="pestanas" aria-label="Contenido del mapa">${this.tabs.map(([k, n]) => `<a href="#/mapas/${e.m}/${k}" ${k === e.tab ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
          <div id="detalle"></div>
        </section>
      </div>`;
    this.mapa = crearMapa($('#lienzo'), e.m, { nombres: e.nombres });
    $('#verNombres').onchange = ev => { e.nombres = ev.target.checked; this.mapa.nombres(e.nombres); };
    this.mapa.svg.addEventListener('click', ev => this.clicMapa(ev));
    $('#detalle').addEventListener('click', ev => this.clic(ev));
    $('.carrusel [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    this.pintar();
    const lienzo = this.mapa;
    Rutas.preparar(e.m).then(() => { if (this.mapa === lienzo && lienzo.svg.isConnected && e.tab === 'jugadas' && !this.reloj) this.dibujarPaso(D.jugadas[e.i], e.paso, false); });
  },
  desmontar() { this.parar(); },
  parar() { clearInterval(this.reloj); this.reloj = null; cancelAnimationFrame(this.raf); },
  pintar() {
    this.mapa.limpiar(); $('#leyenda').textContent = '';
    this.mapa.svg.classList.toggle('apuntar', !!(this.e.quiz || this.e.nuevo));
    this[this.e.tab]($('#detalle'), MAPAS[this.e.m]);
  },
  clic(ev) {
    const b = ev.target.closest('[data-a]'); if (!b) return;
    const e = this.e, v = b.dataset.v, D = MAPAS[e.m];
    const a = {
      zona: () => { e.zona = +v; this.pintar(); },
      elegir: () => { this.parar(); e.i = +v; e.paso = 0; this.pintar(); },
      paso: () => { this.parar(); this.irPaso(+v); },
      play: () => this.reproducir(),
      quiz: () => { e.quiz = { n: 0, ok: 0, lista: J.mapas[e.m].sitios.filter(s => s.n !== 'Aparición').sort(() => Math.random() - .5).slice(0, 10), msg: '' }; this.mapa.nombres(false); this.pintar(); },
      finquiz: () => { e.quiz = null; this.mapa.nombres(e.nombres); this.pintar(); },
      nuevo: () => { e.nuevo = {}; this.pintar(); },
      cancelar: () => { e.nuevo = null; this.pintar(); },
      borrar: () => { const l = leer('lineups', []), x = l.find(q => q.id === v); if (x && confirm(`¿Borrar el lineup «${x.n}»? No se puede deshacer.`)) { guardar('lineups', l.filter(q => q.id !== v)); e.i = 0; this.pintar(); } },
      agente: () => { location.hash = '#/agentes/' + encodeURIComponent(v); },
      apizarra: () => { Coach.desdeJugada(e.m, D.jugadas[e.i]); }
    }[b.dataset.a];
    a?.();
  },
  clicMapa(ev) {
    const e = this.e, p = this.mapa.punto(ev);
    if (e.nuevo && !(e.nuevo.de && e.nuevo.a2)) { e.nuevo.de ? e.nuevo.a2 = p : e.nuevo.de = p; return this.pintar(); }
    if (e.quiz && e.quiz.n < e.quiz.lista.length && !e.quiz.espera) {
      const q = e.quiz, s = q.lista[q.n], dist = t => Math.hypot(t.x - p[0], t.y - p[1]);
      const cerca = [...J.mapas[e.m].sitios].sort((x, y) => dist(x) - dist(y))[0];
      const ok = cerca.id === s.id || dist(s) < 5.5;
      q.ok += ok; q.espera = true;
      q.msg = ok ? 'Correcto.' : `Marcaste ${llamada(cerca)}. ${llamada(s)} está en el punto amarillo.`;
      this.pintar();
      this.mapa.capa('extra').innerHTML = `<circle class="meta" cx="${s.x}" cy="${s.y}" r="2.6"/><circle class="${ok ? 'bien' : 'mal'}" cx="${p[0]}" cy="${p[1]}" r="1.3"/>`;
      setTimeout(() => { if (e.quiz !== q) return; q.n++; q.espera = false; this.pintar(); }, ok ? 900 : 2200);
    }
    const z = ev.target.closest('[data-zona]'); if (z) { e.zona = +z.dataset.zona; this.pintar(); }
  },

  lectura(c, D) {
    const e = this.e, q = e.quiz;
    if (q) {
      const fin = q.n >= q.lista.length;
      c.innerHTML = fin
        ? `<div class="aviso-caja"><h2>${q.ok} de ${q.lista.length}</h2><p>${q.ok >= 9 ? 'Ya puedes dar información sin dudar en este mapa.' : 'Repítelo: con 9 aciertos tus llamadas serán claras.'}</p><div class="acciones"><button class="btn principal" data-a="quiz">Otra vez</button><button class="btn" data-a="finquiz">Volver a la lectura</button></div></div>`
        : `<div class="aviso-caja"><p>Pregunta ${q.n + 1} de ${q.lista.length} · ${q.ok} aciertos</p><h2>Marca en el mapa: ${esc(llamada(q.lista[q.n]))}</h2><p aria-live="polite">${esc(q.msg) || 'Pulsa sobre el minimapa.'}</p><button class="btn" data-a="finquiz">Salir del quiz</button></div>`;
      return;
    }
    const col = { atk: 'atk', def: 'def', ambos: 'amb' };
    this.mapa.capa('zonas').innerHTML = D.zonas.map((z, i) => `<g class="zona ${col[z.q]} ${i === e.zona ? 'sel' : ''}" data-zona="${i}"><title>${esc(z.n)}</title><circle cx="${z.p[0]}" cy="${z.p[1]}" r="${i === e.zona ? 5 : 3.6}"/><circle class="chapa" cx="${z.p[0]}" cy="${z.p[1] - (i === e.zona ? 5 : 3.6)}" r="1.75"/><text x="${z.p[0]}" y="${z.p[1] - (i === e.zona ? 5 : 3.6)}">${i + 1}</text></g>`).join('');
    c.innerHTML = `<h2>Zonas que deciden rondas</h2>
      <ol class="lista-zonas">${D.zonas.map((z, i) => `<li><button data-a="zona" data-v="${i}" aria-expanded="${i === e.zona}"><b class="num ${col[z.q]}">${i + 1}</b>${z.n}</button>${i === e.zona ? `<p>${z.d}</p>` : ''}</li>`).join('')}</ol>
      <div class="ritmo"><div>${lado('atk')}<p>${D.ritmo.atk}</p></div><div>${lado('def')}<p>${D.ritmo.def}</p></div></div>
      <button class="btn principal" data-a="quiz">Practicar ubicaciones en el mapa</button>`;
  },

  humos(c, D) {
    const e = this.e, h = D.humos[e.i];
    this.mapa.capa('humos').innerHTML = h.p.map((p, i) => svgHumo(p[0], p[1], i, p[2])).join('');
    c.innerHTML = this.selector(D.humos, 'Sets de humos') + `<p>${h.d}</p>
      <ol class="pasos-h">${h.p.map(p => `<li>${esc(p[2])}</li>`).join('')}</ol>
      <h2>Quién los pone</h2>
      <div class="controladores">${Object.values(J.agentes).filter(a => a.rol === 'Controlador').map(a => `<button data-a="agente" data-v="${esc(a.n)}"><img src="${a.cara}" alt=""><span>${esc(a.n)}</span></button>`).join('')}</div>
      <p class="nota">Los círculos muestran qué paso tapar. Ajusta el borde en una partida personalizada: el humo debe quedar pegado a la salida del rival, sin dejar rendijas.</p>
      ${this.unVideo(D, /humo/i)}`;
  },

  jugadas(c, D) {
    const e = this.e, j = D.jugadas[e.i], n = j.pasos.length;
    c.innerHTML = this.selector(D.jugadas, 'Jugadas') + `<p>${j.d}</p>
      <div class="reproductor"><button class="btn icono" data-a="paso" data-v="${e.paso - 1}" ${e.paso ? '' : 'disabled'} aria-label="Paso anterior"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
      <button class="btn principal" data-a="play">${this.reloj ? 'Pausar' : e.paso === n - 1 ? 'Ver de nuevo' : 'Reproducir'}</button>
      <button class="btn icono" data-a="paso" data-v="${e.paso + 1}" ${e.paso < n - 1 ? '' : 'disabled'} aria-label="Paso siguiente"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
      <ol class="pasos">${j.pasos.map((p, i) => `<li class="${i === e.paso ? 'act' : ''}"><button data-a="paso" data-v="${i}" ${i === e.paso ? 'aria-current="step"' : ''}><b>${p.t}</b><span>${p.x}</span></button></li>`).join('')}</ol>
      <button class="btn" data-a="apizarra">Editar esta jugada en la pizarra</button>`;
    if (!this.animando) this.dibujarPaso(j, e.paso, false);
  },
  posiciones(j, hasta) {
    const pos = {};
    for (let i = 0; i <= hasta; i++) for (const [a, r] of Object.entries(j.pasos[i].m)) pos[a] = r.at(-1);
    return pos;
  },
  irPaso(n) {
    const e = this.e, j = MAPAS[e.m].jugadas[e.i];
    if (n < 0 || n >= j.pasos.length) return;
    const adelante = n === e.paso + 1;
    e.paso = n; this.animando = true;
    this.jugadas($('#detalle'), MAPAS[e.m]); this.animando = false;
    this.dibujarPaso(j, n, adelante);
  },
  reproducir() {
    const e = this.e, j = MAPAS[e.m].jugadas[e.i], dibujar = () => { this.animando = true; this.jugadas($('#detalle'), MAPAS[e.m]); this.animando = false; };
    if (this.reloj) { this.parar(); this.dibujarPaso(j, e.paso, false); return dibujar(); }
    if (e.paso === j.pasos.length - 1) { e.paso = 0; this.dibujarPaso(j, 0, false); }
    this.reloj = setInterval(() => {
      if (e.paso >= j.pasos.length - 1) { this.parar(); return dibujar(); }
      this.irPaso(e.paso + 1);
    }, 3400);
    dibujar();
  },
  dibujarPaso(j, n, animar) {
    const M = this.mapa, p = j.pasos[n], antes = n ? this.posiciones(j, n - 1) : {}, fin = this.posiciones(j, n);
    cancelAnimationFrame(this.raf);
    const rutas = {};
    for (const a in fin) rutas[a] = p.m[a] ? Rutas.camino(this.e.m, [...(antes[a] ? [antes[a]] : []), ...p.m[a]]) : [Rutas.ajustar(this.e.m, fin[a])];
    M.capa('humos').innerHTML = (p.h || []).map((h, i) => svgHumo(h[0], h[1], i)).join('');
    M.capa('lineas').innerHTML = Object.entries(rutas).filter(([, r]) => r.length > 1).map(([, r]) => `<polyline class="ruta ${j.l}" points="${r.map(q => q.join()).join(' ')}"/>`).join('');
    const util = () => { M.capa('extra').innerHTML = (p.u || []).map(svgUtil).join(''); };
    const poner = t => {
      M.capa('fichas').innerHTML = Object.entries(rutas).map(([a, r]) => {
        const [x, y] = enRuta(r, t); return svgFicha(a, +x.toFixed(2), +y.toFixed(2));
      }).join('');
    };
    if (!animar || quieto()) { poner(1); return util(); }
    M.capa('extra').innerHTML = ''; poner(0);
    const fichas = $$('.ficha', M.capa('fichas')), rs = Object.values(rutas), t0 = performance.now(), dur = 1500;
    const cuadro = t => {
      const k = Math.min(1, (t - t0) / dur), s = 1 - (1 - k) ** 3;
      fichas.forEach((f, i) => { const [x, y] = enRuta(rs[i], s); f.setAttribute('transform', `translate(${x} ${y})`); });
      if (k < 1) this.raf = requestAnimationFrame(cuadro); else util();
    };
    this.raf = requestAnimationFrame(cuadro);
  },

  lineups(c, D) {
    const e = this.e;
    if (e.nuevo) return this.formLineup(c);
    const mios = leer('lineups', []).filter(l => l.m === e.m), lista = [...D.lineups, ...mios], l = lista[e.i] || lista[0], h = hab(l.a, l.k);
    this.mapa.capa('extra').innerHTML = svgUtil([l.a, l.k, ...l.de, ...l.a2]);
    this.mapa.capa('fichas').innerHTML = svgFicha(l.a, ...l.de);
    c.innerHTML = `<div class="lista-lineups" role="group" aria-label="Lineups">${lista.map((x, i) => `<button data-a="elegir" data-v="${i}" aria-pressed="${x === l}"><img src="${cara(x.a)}" alt=""><img class="hab" src="${hab(x.a, x.k)?.i || ''}" alt=""><span><b>${esc(x.n)}</b><small>${esc(x.a)} · ${x.id ? '' : (TIPOS[tipoDe(x.a, x.k)]?.[1] || 'uso').replace(/^./, q => q.toUpperCase()) + ' · '}${x.l === 'atk' ? 'Ataque' : 'Defensa'}${x.id ? ' · Mío' : ''}</small></span></button>`).join('')}</div>
      <button class="btn" data-a="nuevo">Agregar mi lineup</button>
      <h2>${esc(l.n)}</h2><p><b>${esc(l.a)}, ${esc(h?.n || l.k)} (${l.k}).</b> ${esc(l.d)}</p>
      ${l.img ? `<img class="captura" src="${esc(l.img)}" alt="Captura del lineup ${esc(l.n)}">` : ''}
      ${l.v ? tarjetaVideo(this.datosVideo(D, l)) : ''}
      ${l.id ? `<button class="btn peligro" data-a="borrar" data-v="${esc(l.id)}">Borrar este lineup</button>` : `<p class="nota">La flecha indica zona de lanzamiento y objetivo, no el punto exacto de mira. Busca en el video un lineup hacia esta zona y, cuando lo domines, guarda tu propia captura.</p>`}`;
  },
  datosVideo(D, l) { return D.videos.find(v => v[0] === l.v) || [l.v, l.id ? l.n : 'Video de referencia', l.id ? 'Tu video' : '']; },
  formLineup(c) {
    const n = this.e.nuevo, M = this.mapa;
    if (n.de) M.capa('extra').innerHTML = `<circle class="bien" cx="${n.de[0]}" cy="${n.de[1]}" r="1.5"/>` + (n.a2 ? `<path class="ruta atk" d="M${n.de} L${n.a2}" marker-end="url(#punta)"/>` : '');
    if (!n.a2) { c.innerHTML = `<div class="aviso-caja"><h2>${n.de ? 'Ahora marca dónde cae' : 'Marca desde dónde se lanza'}</h2><p>Pulsa sobre el minimapa.</p><button class="btn" data-a="cancelar">Cancelar</button></div>`; return; }
    const ags = Object.keys(J.agentes).sort();
    c.innerHTML = `<form class="form" id="fl"><h2>Datos del lineup</h2>
      <label>Nombre<input name="n" required maxlength="60" placeholder="Post-plant en B"></label>
      <div class="dos"><label>Agente<select name="a">${ags.map(a => `<option>${esc(a)}</option>`).join('')}</select></label><label>Habilidad<select name="k"></select></label></div>
      <label>Bando<select name="l"><option value="atk">Ataque</option><option value="def">Defensa</option></select></label>
      <label>Cómo se hace<textarea name="d" rows="3" maxlength="600" placeholder="Pégate a la esquina, apunta a la antena y lanza sin saltar"></textarea></label>
      <label>Video de YouTube (opcional)<input name="v" inputmode="url" placeholder="https://youtu.be/..."></label>
      <label>Captura (opcional)<input name="img" type="file" accept="image/*"></label>
      <p class="error" id="flError" role="alert"></p>
      <div class="acciones"><button class="btn principal">Guardar lineup</button><button type="button" class="btn" data-a="cancelar">Cancelar</button></div></form>`;
    const f = $('#fl'), habs = () => { f.k.innerHTML = J.agentes[f.a.value].hab.map(h => `<option value="${h.k}">${esc(h.n)} (${h.k})</option>`).join(''); };
    f.a.onchange = habs; habs();
    f.onsubmit = async ev => {
      ev.preventDefault();
      const v = f.v.value.trim(), id = v ? idVideo(v) : '';
      if (v && !id) { $('#flError').textContent = 'Ese enlace no parece de YouTube. Copia la dirección completa del video.'; return f.v.focus(); }
      let img = '';
      try { if (f.img.files[0]) img = await achicar(f.img.files[0]); } catch { $('#flError').textContent = 'No se pudo leer la imagen. Prueba con JPG o PNG.'; return; }
      const mios = leer('lineups', []);
      if (guardar('lineups', [...mios, { id: uid(), m: this.e.m, n: f.n.value.trim(), a: f.a.value, k: f.k.value, l: f.l.value, d: f.d.value.trim(), v: id, img, de: n.de, a2: n.a2 }])) {
        this.e.nuevo = null; this.e.i = MAPAS[this.e.m].lineups.length + mios.filter(l => l.m === this.e.m).length; this.pintar(); avisar('Lineup guardado en este navegador.');
      }
    };
  },

  compos(c, D) {
    c.innerHTML = D.compos.map(k => { const f = FUENTES[k.f]; return `<section class="compo"><h2>${f.n}</h2><div class="cinco">${k.a.map(a => `<button data-a="agente" data-v="${esc(a)}"><img src="${cara(a)}" alt=""><b>${esc(a)}</b><small>${esc(J.agentes[a]?.rol || '')}</small></button>`).join('')}</div><p>${k.d}${k.alt ? ` <b>Cambio posible:</b> ${k.alt}.` : ''}</p><p class="nota">Fuente: <a href="${f.u}" target="_blank" rel="noopener">${f.s}</a></p></section>`; }).join('') +
      `<p>Si tu equipo no se coordina, cambia al agente más difícil por uno que domines, pero conserva al menos un controlador y un iniciador.</p>`;
  },
  videos(c, D) { c.innerHTML = `<div class="videos">${D.videos.map(tarjetaVideo).join('')}</div><p><a href="${buscarYT(this.e.m + ' guide 2026')}" target="_blank" rel="noopener">Buscar más videos de ${this.e.m} en YouTube</a></p>`; },
  unVideo(D, re) { const v = D.videos.find(x => re.test(x[1])); return v ? '<h2>Míralo en el juego</h2>' + tarjetaVideo(v) : `<h2>Míralo en el juego</h2>${tarjetaVideo(VIDEOS_GUIA.humos[1])}`; },
  selector(l, t) { return `<div class="selector" role="group" aria-label="${t}">${l.map((x, i) => `<button data-a="elegir" data-v="${i}" aria-pressed="${i === this.e.i}">${lado(x.l)}<b>${x.n}</b></button>`).join('')}</div>`; }
};
function enRuta(r, t) {
  if (r.length === 1) return r[0];
  const d = r.slice(1).map((p, i) => Math.hypot(p[0] - r[i][0], p[1] - r[i][1]));
  let q = t * d.reduce((a, b) => a + b, 0);
  for (let i = 0; i < d.length; i++) { if (q <= d[i] || i === d.length - 1) { const k = d[i] ? Math.min(1, q / d[i]) : 1; return [r[i][0] + (r[i + 1][0] - r[i][0]) * k, r[i][1] + (r[i + 1][1] - r[i][1]) * k]; } q -= d[i]; }
}
async function achicar(archivo) {
  const b = await createImageBitmap(archivo), k = Math.min(1, 1100 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .78);
}
