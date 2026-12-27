/* Sección Coach: pizarra táctica, diagnóstico, simulador de decisiones y jugadores. */

/* Cómo se dibuja cada habilidad en la pizarra, en orden Q E C X:
   p punto, h humo, z zona (el borde ajusta el tamaño), l muro o cable (dos extremos), m dirección en la que mira, f lanzamiento (desde, hasta),
   - no se coloca: armas, curaciones, impulsos y mejoras propias, que no se ofrecen */
const FORMA = {
  Astra: 'zhzl', Breach: 'fffm', Brimstone: 'zhzz', Chamber: '-pz-', Clove: 'zh--', Cypher: 'hml-', Deadlock: 'zzzf', Fade: 'zzfm', Gekko: 'ffzf', Harbor: 'lhzl',
  Hush: 'fzff', Iso: 'f-lf', Jett: '--h-', 'KAY/O': 'fzzz', Killjoy: 'zmzz', Miks: '-hzm', Neon: 'f-l-', Omen: 'fhfp', Phoenix: 'zflp', Raze: 'pzff', Reyna: '--p-',
  Sage: 'z-l-', Skye: 'ff-f', Sova: 'ffff', Tejo: 'fzfl', Veto: 'zzp-', Viper: 'hlzz', Vyse: 'lmzz', Waylay: '-pzm', Yoru: 'fff-'
};
const colocables = a => J.agentes[a].hab.filter(h => FORMA[a]?.['QECX'.indexOf(h.k)] !== '-');
const formaDe = (a, k) => FORMA[a]?.['QECX'.indexOf(k)] || 'p';
const COMO = {
  p: 'Pulsa el mapa para colocarla.', h: 'Pulsa donde cae el humo.', z: 'Pulsa el mapa para colocarla, o arrastra desde el centro para elegir el tamaño.',
  l: 'Arrastra de un extremo al otro.', m: 'Arrastra desde donde la colocas hacia donde mira.', f: 'Arrastra desde donde se lanza hasta donde cae.'
};
const dentro = v => +Math.max(0, Math.min(100, v)).toFixed(1);
/* Si solo se pulsa, sin arrastrar, la habilidad sale con un tamaño inicial */
const puntosHab = (f, k, [x, y]) => f === 'l' ? [[dentro(x - 5), y], [dentro(x + 5), y]] : f === 'm' ? [[x, y], [x, y < 12 ? y + 10 : dentro(y - 10)]] : f === 'z' ? (r => [[x, y], [x + r > 100 ? x - r : x + r, y].map(dentro)])(k === 'X' ? 10 : 4.5) : [[x, y]];
function svgHab(s, i, tiradores) {
  const h = hab(s.a, s.k), [a, b] = s.p, c = s.f === 'l' && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : s.f === 'f' && b ? b : a;
  const d = b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0, u = b ? Math.atan2(b[1] - a[1], b[0] - a[0]) : 0;
  const zona = s.f === 'h' ? `<circle class="nube" cx="${a[0]}" cy="${a[1]}" r="3.9"/>` : s.f === 'z' && b ? `<circle class="area" cx="${a[0]}" cy="${a[1]}" r="${d}"/>`
    : s.f === 'm' && b ? `<path class="area" d="M${a}L${a[0] + Math.cos(u - .3) * d} ${a[1] + Math.sin(u - .3) * d}A${d} ${d} 0 0 1 ${a[0] + Math.cos(u + .3) * d} ${a[1] + Math.sin(u + .3) * d}Z"/>` : '';
  /* la flecha termina antes del icono, para que se vea la punta */
  const fin = s.f === 'f' && d > 4 ? [b[0] - Math.cos(u) * 2.9, b[1] - Math.sin(u) * 2.9] : b;
  const linea = 'lf'.includes(s.f) && b ? `<path class="agarre" d="M${a}L${b}"/><path class="${s.f === 'l' ? 'muro' : 'vuelo'}" d="M${a}L${fin}"${s.f === 'f' && d > 4 ? ' marker-end="url(#punta)"' : ''}/>` : '';
  const tira = !tiradores || !b ? '' : (s.f === 'l' ? [0, 1] : s.f === 'f' ? [0] : [1]).map(n => `<g class="tirador" data-t="${n}"><circle class="toque" cx="${s.p[n][0]}" cy="${s.p[n][1]}" r="2.3"/><circle cx="${s.p[n][0]}" cy="${s.p[n][1]}" r=".95"/></g>`).join('');
  return `<g class="habilidad ${s.b === 'e' ? 'rival' : ''}" data-s="${i}" tabindex="0" role="img" aria-label="${esc(h?.n || s.k)}, ${esc(s.a)}${s.b === 'e' ? ', rival' : ''}"><title>${esc(h?.n || s.k)} (${esc(s.a)}${s.b === 'e' ? ', rival' : ''})</title>${zona}${linea}<g class="chapa" transform="translate(${c})"><circle class="toque" r="2.9"/><rect x="-1.9" y="-1.9" width="3.8" height="3.8" rx=".7"/><image href="${h?.i || ''}" x="-1.45" y="-1.45" width="2.9" height="2.9"/></g>${tira}</g>`;
}

const Coach = {
  t: 'pizarra',
  temas: [['pizarra', 'Pizarra'], ['diagnostico', 'Diagnóstico'], ['simulador', 'Simulador'], ['jugadores', 'Jugadores']],
  montar(caja, [t]) {
    this.t = this.temas.some(x => x[0] === t) ? t : 'pizarra';
    caja.innerHTML = `<div class="cabeza"><h1>Coach</h1><nav class="pestanas" aria-label="Herramientas">${this.temas.map(([k, n]) => `<a href="#/coach/${k}" ${k === this.t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav></div><div id="tema"></div>`;
    this[this.t]($('#tema'));
  },
  desmontar() { clearInterval(this.reloj); this.reloj = null; document.onkeydown = null; },

  /* ---------- Pizarra ---------- */
  P: null, her: 'mover', bando: 'a', ag: 'Omen', tecla: 'E',
  vacia: m => ({ m, n: '', c: 0, cuadros: [{ f: [], s: [], nota: '' }] }),
  desdeJugada(m, j) {
    this.P = { m, n: j.n, c: 0, cuadros: j.pasos.map((p, i) => ({
      f: Object.entries(VistaMapas.posiciones(j, i)).map(([a, [x, y]]) => ({ id: a, a, x, y, b: 'a' })),
      s: [...(p.h || []).map(h => ({ t: 'humo', p: [h] })), ...(p.u || []).map(u => ({ t: 'hab', a: u[0], k: u[1], b: 'a', f: 'f', p: [[u[2], u[3]], [u[4], u[5]]] }))], nota: p.t + ': ' + p.x })) };
    this.guardarBorrador(); location.hash = '#/coach/pizarra';
  },
  guardarBorrador() { guardar('borrador', this.P); },
  valida(p) {
    const n = v => typeof v === 'number' && isFinite(v), par = q => Array.isArray(q) && q.length === 2 && q.every(n);
    if (!p || !J.mapas[p.m] || !Array.isArray(p.cuadros) || !p.cuadros.length || p.cuadros.length > 40) return null;
    if (!p.cuadros.every(c => c && Array.isArray(c.f) && Array.isArray(c.s) && c.f.every(f => J.agentes[f.a] && n(f.x) && n(f.y)) && c.s.every(s => s && ['humo', 'flecha', 'trazo', 'texto', 'hab'].includes(s.t) && Array.isArray(s.p) && s.p.length && s.p.every(par) && (s.t !== 'flecha' || s.p.length > 1) && (s.t !== 'hab' || (hab(s.a, s.k) && /^[phzlmf]$/.test(s.f) && s.p.length < 3))))) return null;
    return { m: p.m, n: String(p.n || '').slice(0, 60), c: 0, cuadros: p.cuadros.map(c => ({ f: c.f.map(f => ({ id: String(f.id || uid()), a: f.a, x: f.x, y: f.y, b: f.b === 'e' ? 'e' : 'a' })), s: c.s.map(s => s.t === 'hab' ? { t: 'hab', a: s.a, k: s.k, b: s.b === 'e' ? 'e' : 'a', f: s.f, p: s.p } : ({ t: s.t, p: s.p, x: s.x ? String(s.x).slice(0, 40) : undefined })), nota: String(c.nota || '').slice(0, 400) })) };
  },
  pizarra(c) {
    this.P ??= this.valida(leer('borrador')) || this.vacia('Summit');
    const her = [['mover', 'Mover'], ['agente', 'Agente'], ['hab', 'Habilidad'], ['humo', 'Humo'], ['flecha', 'Flecha'], ['trazo', 'Lápiz'], ['texto', 'Texto'], ['borrar', 'Borrar']];
    c.innerHTML = `<div class="mesa pizarra"><section class="tablero"><div class="herramientas" role="group" aria-label="Herramientas">${her.map(([k, n]) => `<button data-her="${k}">${n}</button>`).join('')}<button data-ac="deshacer">Deshacer</button></div>
        <div class="lienzo" id="lienzo"></div>
        <div class="cuadros"><div id="tira" role="group" aria-label="Pasos de la jugada"></div><button class="btn" data-ac="mas">Agregar paso</button><button class="btn" data-ac="quitar">Quitar paso</button><button class="btn principal" data-ac="play">Reproducir</button></div></section>
      <section class="panel form"><div class="dos"><label>Mapa<select id="pm">${[...ROTACION, ...Object.keys(J.mapas).filter(m => !ROTACION.includes(m))].map(m => `<option value="${esc(m)}">${esc(m)}${ROTACION.includes(m) ? '' : ' (fuera de rotación)'}</option>`).join('')}</select></label><label>Nombre<input id="pn" maxlength="60" placeholder="Ejecución a B"></label></div>
        <div id="ops"></div>
        <label>Nota de este paso<textarea id="nota" rows="3" maxlength="400" placeholder="Qué hace cada uno y cuál es la señal"></textarea></label>
        <div class="acciones"><button class="btn principal" data-ac="guardar">Guardar jugada</button><button class="btn" data-ac="nueva">Nueva</button><button class="btn" data-ac="exportar">Exportar</button><label class="btn archivo">Importar<input type="file" id="imp" accept=".json,application/json"></label></div>
        <h2>Jugadas guardadas</h2><div id="guardadas"></div></section></div>`;
    this.mapa = crearMapa($('#lienzo'), this.P.m, { nombres: true });
    this.hist = [];
    c.onclick = e => {
      const h = e.target.closest('button[data-her]'), a = e.target.closest('[data-ac]'), g = e.target.closest('[data-ag]'), b = e.target.closest('[data-b]'), q = e.target.closest('[data-c]:not(g)'), k = e.target.closest('[data-k]');
      if (h) { this.her = h.dataset.her; this.ops(); this.dib(); }
      if (g) { this.ag = g.dataset.ag; if (this.her !== 'hab') this.her = 'agente'; this.ops(); $(`[data-ag="${CSS.escape(this.ag)}"]`)?.focus({ preventScroll: true }); }
      if (k) { this.tecla = k.dataset.k; this.ops(); $(`[data-k=${this.tecla}]`).focus({ preventScroll: true }); }
      if (b) { this.bando = b.dataset.b; this.ops(); }
      if (q) { this.alto(); this.P.c = +q.dataset.c; this.dib(); }
      if (a) this.accion(a.dataset.ac, a.dataset.v);
    };
    $('#pm').onchange = e => {
      const lleno = this.P.cuadros.some(q => q.f.length || q.s.length);
      if (lleno && !confirm('Cambiar de mapa vacía la pizarra. ¿Continuar?')) return e.target.value = this.P.m;
      this.P = this.vacia(e.target.value); this.guardarBorrador(); this.pizarra(c);
    };
    $('#pn').oninput = e => { this.P.n = e.target.value; this.guardarBorrador(); };
    $('#nota').oninput = e => { this.cq().nota = e.target.value; this.guardarBorrador(); };
    $('#imp').onchange = async e => {
      try { const p = this.valida(JSON.parse(await e.target.files[0].text())); if (!p) throw 0; this.P = p; this.guardarBorrador(); this.pizarra(c); avisar('Jugada importada.'); }
      catch { avisar('Ese archivo no es una jugada exportada desde esta app.'); e.target.value = ''; }
    };
    this.gestos(); this.ops(); this.dib(); this.listar();
    document.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); this.accion('deshacer'); } };
  },
  cq() { return this.P.cuadros[this.P.c]; },
  marca() { this.hist.push(JSON.stringify(this.P)); if (this.hist.length > 40) this.hist.shift(); },
  ops() {
    $$('[data-her]').forEach(b => b.setAttribute('aria-pressed', b.dataset.her === this.her));
    this.mapa.svg.dataset.her = this.her;
    if (!colocables(this.ag).some(h => h.k === this.tecla)) this.tecla = colocables(this.ag)[0].k;
    const txt = { mover: 'Arrastra fichas, habilidades y humos. Los puntos blancos cambian el tamaño o la dirección. Con el teclado: enfoca un elemento y usa las flechas; Supr lo quita.', hab: 'Elige el agente y la habilidad. ' + COMO[formaDe(this.ag, this.tecla)], agente: 'Elige agente y bando, luego pulsa el mapa.', humo: 'Pulsa donde cae el humo.', flecha: 'Arrastra desde el inicio hasta el destino.', trazo: 'Dibuja a mano alzada.', borrar: 'Pulsa cualquier elemento para quitarlo.', texto: 'Escribe la etiqueta y pulsa el mapa.' }[this.her];
    const txtPrev = $('#etq')?.value || '';
    $('#ops').innerHTML = `<p class="nota">${txt}</p>` + (this.her === 'agente' || this.her === 'hab' ? pestanas([['a', 'Mi equipo'], ['e', 'Rival']], this.bando, 'data-b') + (this.her === 'hab' ? `<div class="poderes" role="group" aria-label="Habilidades de ${esc(this.ag)}">${colocables(this.ag).map(h => `<button type="button" data-k="${h.k}" aria-pressed="${h.k === this.tecla}"><img src="${h.i || ''}" alt=""><span>${esc(h.n)}</span><kbd>${h.k}</kbd></button>`).join('')}</div>${colocables(this.ag).length < 4 ? `<p class="nota">No se colocan en el mapa: ${J.agentes[this.ag].hab.filter(h => !colocables(this.ag).includes(h)).map(h => esc(h.n) + ' (' + h.k + ')').join(', ')}.</p>` : ''}` : '') + `<div class="paleta">${Object.values(J.agentes).sort((a, b) => a.rol.localeCompare(b.rol) || a.n.localeCompare(b.n)).map(a => `<button data-ag="${esc(a.n)}" aria-pressed="${a.n === this.ag}" title="${esc(a.n)}"><img src="${a.cara}" alt="${esc(a.n)}"></button>`).join('')}</div>` : '') + (this.her === 'texto' ? `<label>Etiqueta<input id="etq" maxlength="40" value="${esc(txtPrev || 'Señal')}"></label>` : '');
  },
  dib() {
    const q = this.cq(), M = this.mapa, forma = (s, i) => {
      const p = s.p;
      if (s.t === 'hab') return svgHab(s, i, this.her === 'mover' && !this.reloj);
      if (s.t === 'humo') return `<g data-s="${i}">${svgHumo(p[0][0], p[0][1])}</g>`;
      if (s.t === 'texto') return `<g data-s="${i}"><text class="etiqueta" x="${p[0][0]}" y="${p[0][1]}">${esc(s.x)}</text></g>`;
      const d = s.t === 'flecha' ? [p[0], p.at(-1)] : p, pts = d.map(v => v.join()).join(' ');
      return `<g data-s="${i}"><polyline class="agarre" points="${pts}"/><polyline class="dibujo" points="${pts}" ${s.t === 'flecha' ? 'marker-end="url(#punta)"' : ''}/></g>`;
    };
    M.capa('humos').innerHTML = q.s.map((s, i) => s.t === 'humo' ? forma(s, i) : '').join('');
    M.capa('lineas').innerHTML = [s => s.t !== 'hab', s => s.t === 'hab'].map(v => q.s.map((s, i) => s.t !== 'humo' && v(s) ? forma(s, i) : '').join('')).join('');
    M.capa('fichas').innerHTML = q.f.map((f, i) => svgFicha(f.a, f.x, f.y, f.b, `data-f="${i}" tabindex="0"`)).join('');
    $('#tira').innerHTML = this.P.cuadros.map((_, i) => `<button data-c="${i}" aria-pressed="${i === this.P.c}" aria-label="Paso ${i + 1}">${i + 1}</button>`).join('');
    $('#pm').value = this.P.m; if ($('#pn').value !== this.P.n) $('#pn').value = this.P.n;
    if (document.activeElement !== $('#nota')) $('#nota').value = q.nota;
    $('[data-ac=quitar]').disabled = this.P.cuadros.length < 2;
    $('[data-ac=play]').disabled = this.P.cuadros.length < 2;
    $('[data-ac=play]').textContent = this.reloj ? 'Pausar' : 'Reproducir';
  },
  fin() { this.guardarBorrador(); this.dib(); },
  gestos() {
    const svg = this.mapa.svg; let ar = null;
    svg.onpointerdown = e => {
      if (e.button) return;
      this.alto();
      const p = this.mapa.punto(e), q = this.cq(), f = e.target.closest('[data-f]'), s = e.target.closest('[data-s]');
      if (this.her === 'mover') {
        if (!f && s === null) return;
        if (!f && !['humo', 'texto', 'hab'].includes(q.s[+s.dataset.s].t)) return;
        this.marca(); ar = f ? { o: q.f[+f.dataset.f] } : { h: q.s[+s.dataset.s], t: e.target.closest('[data-t]')?.dataset.t, de: p, p0: structuredClone(q.s[+s.dataset.s].p) };
      } else if (this.her === 'borrar') {
        if (!f && !s) return; this.marca();
        f ? q.f.splice(+f.dataset.f, 1) : q.s.splice(+s.dataset.s, 1); return this.fin();
      } else {
        this.marca();
        if (this.her === 'agente') { const ya = q.f.find(x => x.a === this.ag && x.b === this.bando); ya ? Object.assign(ya, { x: p[0], y: p[1] }) : q.f.push({ id: uid(), a: this.ag, x: p[0], y: p[1], b: this.bando }); return this.fin(); }
        if (this.her === 'humo') { q.s.push({ t: 'humo', p: [p] }); return this.fin(); }
        if (this.her === 'texto') { const x = $('#etq').value.trim(); if (!x) { this.hist.pop(); avisar('Escribe primero la etiqueta.'); return; } q.s.push({ t: 'texto', p: [p], x }); return this.fin(); }
        if (this.her === 'hab') { const f = formaDe(this.ag, this.tecla), n = { t: 'hab', a: this.ag, k: this.tecla, b: this.bando, f, p: puntosHab(f, this.tecla, p) }; q.s.push(n); if ('ph'.includes(f)) return this.fin(); ar = { n, de: p }; this.dib(); }
        else {
        ar = { d: { t: this.her, p: [p, p] } }; q.s.push(ar.d); }
      }
      svg.setPointerCapture(e.pointerId); e.preventDefault();
    };
    svg.onpointermove = e => {
      if (!ar) return; const p = this.mapa.punto(e);
      if (ar.o) [ar.o.x, ar.o.y] = p; else if (ar.n) { if (Math.hypot(p[0] - ar.de[0], p[1] - ar.de[1]) >= 1.5) ar.n.p = [ar.de, p]; }
      else if (ar.t) ar.h.p[+ar.t] = p;
      else if (ar.h) this.correr(ar.h, ar.p0, p[0] - ar.de[0], p[1] - ar.de[1]);
      else if (ar.d.t === 'flecha') ar.d.p[1] = p; else { const u = ar.d.p.at(-1); if (Math.hypot(u[0] - p[0], u[1] - p[1]) > .7) ar.d.p.push(p); }
      this.dib();
    };
    svg.onpointerup = svg.onpointercancel = () => {
      if (!ar) return;
      if (ar.d) { const [a, b] = [ar.d.p[0], ar.d.p.at(-1)]; if (ar.d.t === 'flecha' ? Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5 : ar.d.p.length < 3) { this.cq().s.pop(); this.hist.pop(); } }
      ar = null; this.fin();
    };
    svg.onkeydown = e => {
      const f = e.target.closest?.('[data-f]'), g = e.target.closest?.('.habilidad'); if (!f && !g) return;
      const i = +(f ? f.dataset.f : g.dataset.s), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], o = f ? this.cq().f[i] : this.cq().s[i];
      if (d && g) { this.marca(); this.correr(o, o.p, d[0], d[1]); }
      else if (d) { this.marca(); o.x = Math.max(0, Math.min(100, o.x + d[0])); o.y = Math.max(0, Math.min(100, o.y + d[1])); }
      else if (e.key === 'Delete') { this.marca(); (f ? this.cq().f : this.cq().s).splice(i, 1); } else return;
      e.preventDefault(); this.fin(); $(f ? `[data-f="${i}"]` : `.habilidad[data-s="${i}"]`, svg)?.focus();
    };
  },
  /* mueve todos los puntos juntos, sin deformar la figura ni salirse del mapa */
  correr(s, p0, dx, dy) {
    const lim = (d, i) => Math.max(-Math.min(...p0.map(p => p[i])), Math.min(100 - Math.max(...p0.map(p => p[i])), d));
    dx = lim(dx, 0); dy = lim(dy, 1); s.p = p0.map(([x, y]) => [dentro(x + dx), dentro(y + dy)]);
  },
  alto() { if (this.reloj) { clearInterval(this.reloj); this.reloj = null; cancelAnimationFrame(this.raf); this.dib(); } },
  avanzar() {
    const antes = this.cq().f; this.P.c++; this.dib();
    if (quieto()) return;
    const fs = this.cq().f, gs = $$('.ficha', this.mapa.capa('fichas')), t0 = performance.now();
    const cuadro = t => {
      const k = Math.min(1, (t - t0) / 1100), s = 1 - (1 - k) ** 3;
      fs.forEach((f, i) => { const o = antes.find(x => x.id === f.id) || f; gs[i]?.setAttribute('transform', `translate(${o.x + (f.x - o.x) * s} ${o.y + (f.y - o.y) * s})`); });
      if (k < 1) this.raf = requestAnimationFrame(cuadro);
    };
    this.raf = requestAnimationFrame(cuadro);
  },
  accion(a, v) {
    const P = this.P, lista = leer('jugadas', []);
    if (a !== 'play') this.alto();
    if (a === 'deshacer') { const h = this.hist.pop(); if (!h) return avisar('No hay nada que deshacer.'); this.P = JSON.parse(h); this.fin(); }
    if (a === 'mas') { if (P.cuadros.length >= 40) return; this.marca(); const n = structuredClone(this.cq()); n.nota = ''; n.s = n.s.filter(s => s.t === 'humo' || (s.t === 'hab' && s.f !== 'f')); /* lo lanzado no se repite en el paso siguiente */ P.cuadros.splice(P.c + 1, 0, n); P.c++; this.fin(); }
    if (a === 'quitar') { this.marca(); P.cuadros.splice(P.c, 1); P.c = Math.min(P.c, P.cuadros.length - 1); this.fin(); }
    if (a === 'play') {
      if (this.reloj) return this.alto();
      P.c = 0;
      this.reloj = setInterval(() => { if (this.P.c >= this.P.cuadros.length - 1) return this.alto(); this.avanzar(); }, 2200);
      this.dib();
    }
    if (a === 'guardar') {
      if (!P.n.trim()) { avisar('Ponle un nombre a la jugada para guardarla.'); return $('#pn').focus(); }
      const i = lista.findIndex(x => x.n === P.n && x.m === P.m); i >= 0 ? lista[i] = P : lista.push(P);
      if (guardar('jugadas', lista)) avisar(i >= 0 ? 'Jugada actualizada.' : 'Jugada guardada en este navegador.'); this.listar();
    }
    if (a === 'nueva') { this.marca(); this.P = this.vacia(P.m); this.fin(); }
    if (a === 'exportar') {
      const nombre = `${(P.n || 'jugada').replace(/[^\p{L}\p{N}]+/gu, '-')}-${P.m}.json`, texto = JSON.stringify(P);
      if (window.AppAndroid) return AppAndroid.guardar(nombre, texto);
      const f = new File([texto], nombre, { type: 'application/json' });
      /* en el iPhone la app instalada no descarga: se abre el menú Compartir */
      if (navigator.standalone && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
      const u = URL.createObjectURL(f), l = document.createElement('a');
      l.href = u; l.download = nombre; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    }
    if (a === 'abrir') { const p = this.valida(lista[+v]); if (!p) return avisar('Esa jugada está dañada y no se puede abrir.'); this.P = p; this.guardarBorrador(); this.pizarra($('#tema')); }
    if (a === 'eliminar' && confirm(`¿Borrar «${lista[+v].n}»? No se puede deshacer.`)) { lista.splice(+v, 1); guardar('jugadas', lista); this.listar(); }
  },
  listar() {
    const l = leer('jugadas', []);
    $('#guardadas').innerHTML = l.length ? `<ul class="filas">${l.map((p, i) => `<li><button class="enlace" data-ac="abrir" data-v="${i}">${esc(p.n)}</button><span>${esc(p.m)}, ${p.cuadros.length} ${p.cuadros.length === 1 ? 'paso' : 'pasos'}</span><button class="enlace peligro" data-ac="eliminar" data-v="${i}" aria-label="Borrar ${esc(p.n)}">Borrar</button></li>`).join('')}</ul>` : '<p class="nota">Coloca agentes y habilidades, agrega pasos y guarda. También puedes abrir cualquier jugada de la sección Mapas aquí para adaptarla.</p>';
  },

  /* ---------- Diagnóstico ---------- */
  diagnostico(c) {
    const js = leer('jugadores', []);
    c.innerHTML = `<form class="diag" id="diag"><p class="idea">Piensa en tus últimas cinco partidas y marca con qué frecuencia te pasa. Recibirás tres prioridades y un plan para la semana.</p>
      ${HABITOS.map(h => `<fieldset><legend>${h.q}</legend><div class="escala">${['Nunca', 'A veces', 'Seguido', 'Siempre'].map((t, i) => `<label><input type="radio" name="${h.k}" value="${i}" required><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}
      <button class="btn principal">Ver mi plan</button></form><div id="plan" tabindex="-1"></div>`;
    $('#diag').onsubmit = e => {
      e.preventDefault();
      const d = new FormData(e.target), top = HABITOS.map(h => ({ h, v: +d.get(h.k) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 3);
      if (!top.length) { $('#plan').innerHTML = '<div class="aviso-caja"><h2>Sin problemas marcados</h2><p>Revisa una repetición y vuelve a responder mirando la pantalla: casi nadie recuerda bien sus muertes.</p></div>'; return $('#plan').focus(); }
      $('#plan').innerHTML = `<h2>Tu plan de la semana</h2><p>Trabaja una prioridad cada vez. Empieza por la primera y pasa a la siguiente cuando cumplas su meta.</p><ol class="plan">${top.map(({ h }) => `<li><h3>${h.p}</h3><ul>${h.pl.map(p => `<li>${p}</li>`).join('')}</ul><p><b>Meta:</b> ${h.m}</p></li>`).join('')}</ol>
        <form class="form linea-form" id="asignar"><label>Guardar en el jugador<input name="n" list="ljs" required maxlength="40" placeholder="Nombre"><datalist id="ljs">${js.map(j => `<option value="${esc(j.n)}">`).join('')}</datalist></label><button class="btn principal">Guardar plan</button></form>`;
      $('#plan').scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); $('#plan').focus({ preventScroll: true });
      $('#asignar').onsubmit = ev => {
        ev.preventDefault();
        const n = ev.target.n.value.trim(); if (!n) return;
        const l = leer('jugadores', []); let j = l.find(x => x.n.toLowerCase() === n.toLowerCase());
        if (!j) l.push(j = { id: uid(), n, rol: '', metas: [], notas: [] });
        for (const { h } of top) if (!j.metas.some(m => m.t === `${h.p}: ${h.m}` && !m.ok)) j.metas.push({ t: `${h.p}: ${h.m}`, ok: false });
        if (guardar('jugadores', l)) { avisar('Plan guardado.'); location.hash = '#/coach/jugadores'; }
      };
    };
  },

  /* ---------- Simulador ---------- */
  simulador(c, i = 0, ok = 0) {
    if (i >= ESCENARIOS.length) {
      c.innerHTML = `<div class="aviso-caja ancho"><h2>${ok} de ${ESCENARIOS.length} decisiones correctas</h2><p>${ok >= 7 ? 'Buen criterio. Prueba a explicar cada respuesta en voz alta a tu equipo.' : 'Repasa los principios de lectura y vuelve a intentarlo.'}</p><div class="acciones"><button class="btn principal" id="otra">Repetir</button><a class="btn" href="#/jugar/lectura">Leer el mapa</a></div></div>`;
      $('#otra').onclick = () => this.simulador(c); return;
    }
    const s = ESCENARIOS[i], orden = s.o.map((o, k) => k).sort(() => Math.random() - .5);
    c.innerHTML = `<div class="mesa"><section class="tablero"><div class="lienzo" id="lienzo"></div><div class="pie-mapa"><span class="leyenda"><i class="p al"></i>Tu equipo <i class="p en"></i>Rival <i class="p sp"></i>Spike</span></div></section>
      <section class="panel"><p class="nota">Situación ${i + 1} de ${ESCENARIOS.length} · ${s.m}</p>${lado(s.l)}<h2>${s.t}</h2><p>${s.d}</p><div class="opciones">${orden.map(k => `<button data-o="${k}">${s.o[k][0]}</button>`).join('')}</div><div id="expl" aria-live="polite"></div></section></div>`;
    const M = crearMapa($('#lienzo'), s.m, { nombres: true });
    M.capa('humos').innerHTML = (s.h || []).map(h => svgHumo(h[0], h[1])).join('');
    M.capa('fichas').innerHTML = (s.sp ? svgSpike(s.sp[0], s.sp[1] - (s.s.some(f => f[1] === s.sp[0] && f[2] === s.sp[1]) ? 4.6 : 0)) : '') + s.s.map(f => svgFicha(...f)).join('');
    $$('[data-o]', c).forEach(b => b.onclick = () => {
      const o = s.o[+b.dataset.o]; ok += o[1];
      $$('[data-o]', c).forEach(x => { x.disabled = true; const r = s.o[+x.dataset.o][1]; if (r) x.classList.add('bien'); else if (x === b) x.classList.add('mal'); });
      const buena = s.o.find(x => x[1]);
      $('#expl').innerHTML = `<p>${o[2]}</p>${o[1] ? '' : `<p><b>Mejor opción.</b> ${buena[2].replace(/^Correcto\. /, '')}</p>`}<button class="btn principal" id="sig">${i + 1 < ESCENARIOS.length ? 'Siguiente situación' : 'Ver resultado'}</button>`;
      $('#sig').onclick = () => this.simulador(c, i + 1, ok); $('#sig').focus({ preventScroll: true });
    });
  },

  /* ---------- Jugadores ---------- */
  sel: null,
  jugadores(c) {
    const l = leer('jugadores', []), j = l.find(x => x.id === this.sel) || l[0], fijar = () => { guardar('jugadores', l); this.jugadores(c); };
    c.innerHTML = `<div class="equipo"><section><form class="form" id="nj"><label>Agregar jugador<input name="n" required maxlength="40" placeholder="Nombre o nick"></label><label>Rol<select name="rol">${Object.keys(ROLES).map(r => `<option>${r}</option>`).join('')}</select></label><button class="btn principal">Agregar</button></form>
      ${l.length ? `<ul class="filas">${l.map(x => `<li><button class="enlace" data-j="${x.id}" aria-pressed="${x === j}">${esc(x.n)}</button><span>${x.metas.filter(m => m.ok).length}/${x.metas.length} metas</span></li>`).join('')}</ul>` : ''}</section>
      <section>${j ? `<h2>${esc(j.n)}</h2><p class="nota">${esc(j.rol || 'Sin rol definido')}</p><h3>Metas</h3>${j.metas.length ? `<ul class="metas">${j.metas.map((m, i) => `<li><label class="check"><input type="checkbox" data-m="${i}" ${m.ok ? 'checked' : ''}><span>${esc(m.t)}</span></label><button class="enlace peligro" data-qm="${i}" aria-label="Quitar meta">Quitar</button></li>`).join('')}</ul>` : '<p class="nota">Sin metas todavía. Escribe una o crea un plan en Diagnóstico.</p>'}
        <form class="form linea-form" id="nm"><label>Nueva meta<input name="t" required maxlength="140" placeholder="Usar toda la utilidad antes de morir"></label><button class="btn">Agregar meta</button></form>
        <h3>Notas de sesión</h3><form class="form" id="nn"><label>Qué vieron hoy<textarea name="t" rows="3" required maxlength="1500" placeholder="Ronda 5, Haven: rotó a C sin ver la Spike"></textarea></label><button class="btn">Guardar nota</button></form>
        <ul class="notas">${j.notas.map(n => `<li><time>${new Date(n.f).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}</time><p>${esc(n.t)}</p></li>`).join('')}</ul>
        <button class="btn peligro" id="bj">Borrar jugador</button>` : '<div class="aviso-caja"><h2>Todavía no hay jugadores</h2><p>Agrega a quien entrenas, o a ti, para llevar metas y notas de cada sesión. Todo queda en este navegador.</p></div>'}</section></div>`;
    $('#nj').onsubmit = e => { e.preventDefault(); const n = e.target.n.value.trim(); if (!n) return; const x = { id: uid(), n, rol: e.target.rol.value, metas: [], notas: [] }; l.push(x); this.sel = x.id; fijar(); };
    $$('[data-j]', c).forEach(b => b.onclick = () => { this.sel = b.dataset.j; this.jugadores(c); });
    if (!j) return;
    this.sel = j.id;
    $$('[data-m]', c).forEach(b => b.onchange = () => { j.metas[+b.dataset.m].ok = b.checked; fijar(); });
    $$('[data-qm]', c).forEach(b => b.onclick = () => { j.metas.splice(+b.dataset.qm, 1); fijar(); });
    $('#nm').onsubmit = e => { e.preventDefault(); const t = e.target.t.value.trim(); if (t) { j.metas.push({ t, ok: false }); fijar(); } };
    $('#nn').onsubmit = e => { e.preventDefault(); const t = e.target.t.value.trim(); if (t) { j.notas.unshift({ f: Date.now(), t }); fijar(); } };
    $('#bj').onclick = () => { if (confirm(`¿Borrar a ${j.n} con sus metas y notas? No se puede deshacer.`)) { l.splice(l.indexOf(j), 1); this.sel = null; fijar(); } };
  }
};
