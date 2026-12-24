/* Explorador de lineups: un clip por lineup. Lo usan la sección Lineups y la ficha de cada agente. */
const VERTICAL = c => c.h === 1;
const clipPropio = l => ({ a: l.a, m: l.m, k: l.k, s: l.l, t: 'lineup', z: zonaDe(l.m, l.n), n: l.n, d: l.d, id: l.v, i: 0, f: 0, h: 0, c: 'Tu video', mio: 1 });
/* Qué es cada clip, según el agente y la habilidad. Lineup: solo proyectiles que se lanzan con mira fija.
   Lo que no está aquí (impulsos, teletransportes, definitivas…) no es un lineup: solo sale como ejemplo en Habilidades. */
const TIPO = {
  lineup: { Sova: 'QEX', Viper: 'QC', Brimstone: 'Q', Killjoy: 'C', 'KAY/O': 'QEC', Fade: 'QE', Gekko: 'CE', Raze: 'E', Phoenix: 'QE', Neon: 'Q', Skye: 'E', Yoru: 'Q', Tejo: 'Q', Deadlock: 'EX', Vyse: 'C', Miks: 'C', Hush: 'QE' },
  muro: { Harbor: 'Q', Viper: 'E' }, /* los humos redondos no llevan clip: van en la pizarra de humos.js */
  setup: { Cypher: 'QEC', Chamber: 'C', Killjoy: 'QEX', Deadlock: 'QC', Vyse: 'QE', Veto: 'QE', Sage: 'C' }
};
const tipoDe = (a, k, n = '') => /one-way/i.test(n) ? 'oneway' : !k && a === 'Hush' ? 'lineup' : Object.keys(TIPO).find(t => TIPO[t][a]?.includes(k)) || '';
const TIPOS = { lineup: ['Lineups', 'lineup', 'lineups'], oneway: ['One-ways', 'one-way', 'one-ways'], muro: ['Muros', 'muro', 'muros'], setup: ['Setups', 'setup', 'setups'] };
const clipsTipo = (a, ...t) => clipsDe(a).filter(c => t.includes(c.t));
const clipsDe = a => [...leer('lineups', []).filter(l => l.v && (!a || l.a === a)).map(clipPropio),
  ...[...Object.entries(CLIPS), ...Object.entries(ONEWAYS)].filter(([n]) => !a || n === a).flatMap(([n, l]) => l.map(([m, k, s, t, id, i, f, h, p, c]) => ({ a: n, m, k, s, t: tipoDe(n, k, t), z: zonaDe(m, t), n: t, id, i, f, h, p, c: c || AUTORES[id] || 'YouTube' })))];
/* Los tramos de un mismo video comparten miniatura: se muestran con su mapa y su habilidad */
const mini = c => `<span class="mini-v">${c.f ? `<img class="foto" loading="lazy" src="${J.mapas[c.m].foto}" alt="">${hab(c.a, c.k) ? `<img class="sello" src="${hab(c.a, c.k).i}" alt="">` : ''}<time>${c.f - c.i} s</time>` : `<img loading="lazy"${c.h ? ' class="vert"' : ''} src="https://i.ytimg.com/vi/${esc(c.id)}/hqdefault.jpg" alt="">`}${c.k ? `<kbd>${esc(c.k)}</kbd>` : ''}</span>`;
const bandoTxt = s => ({ atk: 'Ataque', def: 'Defensa' })[s] || '';

const fechaClip = p => !p ? '' : p === '?' ? '<p class="nota">Fecha sin comprobar: puede ser anterior a los cambios de esta zona del mapa.</p>' : `<p class="nota">Publicado en ${new Date(p + '-15').toLocaleDateString('es', { month: 'long', year: 'numeric' })}.</p>`;

class Explorador {
  constructor(caja, { agente = '', mapa = '', tipos = Object.keys(TIPOS), tipo = '', texto = '', alElegir } = {}) {
    Object.assign(this, { caja, fijo: agente, tipos, e: { a: agente, m: mapa, k: '', s: '', z: '', t: tipo }, q: texto, tope: 24, alElegir });
    caja.innerHTML = `<label class="busca-clip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 5 5"/></svg><input type="search" autocomplete="off" aria-label="Buscar entre los clips" placeholder="${agente ? 'Haven medio' : 'Flecha Sova Haven B'}" value="${esc(texto)}"></label><div class="filtros"></div><div class="resumen-f"><p class="conteo" role="status"></p><button type="button" class="btn" data-limpia hidden>Quitar filtros</button></div><div class="clips"></div><div class="mas"></div>`;
    const campo = $('.busca-clip input', caja);
    campo.oninput = () => { this.q = campo.value; this.tope = 24; this.pintar(); };
    caja.onclick = ev => {
      if (ev.target.closest('[data-limpia]')) { this.q = campo.value = ''; Object.assign(this.e, { a: this.fijo, m: '', k: '', s: '', z: '', t: '' }); this.tope = 24; this.pintar(); campo.focus(); return this.alElegir?.(''); }
      const b = ev.target.closest('[data-f]'), c = ev.target.closest('[data-clip]');
      if (b) { const { f, v } = b.dataset; this.e[f] = v; if (f === 'a') { this.e.k = ''; if (!this.filtra().length) this.e.t = ''; } if (f === 't' && !this.filtra().length) this.e.k = ''; if (f !== 'z' && !this.filtra().length) this.e.z = ''; this.tope = 24; this.pintar(); aparecen($$('.clip', caja)); $(`[data-f="${f}"][data-v="${CSS.escape(v)}"]`, caja)?.focus(); if (f === 'm') this.alElegir?.(v); }
      else if (c) verClip(this.lista, +c.dataset.clip);
      else if (ev.target.closest('[data-mas]')) { const n = this.tope; this.tope += 24; this.pintar(); const l = $$('[data-clip]', caja).slice(n); l[0]?.focus(); aparecen(l); }
    };
    this.pintar();
  }
  filtra(sin) { const e = this.e; return this.todos.filter(c => ['a', 'm', 'k', 's', 't', 'z'].every(f => f === sin || (f === 'z' && sin === 'm') || !e[f] || c[f] === e[f])); } /* la zona no bloquea mapas: al cambiar de mapa se quita si no existe */
  fila(f, t, ops, id = f) {
    const base = this.filtra(f);
    if (!ops.some(([v]) => v && (this.e[f] === v || base.some(x => x[f] === v)))) return '';
    return `<div class="filtro ${f}"><span id="ft-${id}">${t}</span><div role="group" aria-labelledby="ft-${id}">${ops.map(([v, n, img]) => { const c = v ? base.filter(x => x[f] === v).length : base.length; return `<button type="button"${f === 'z' && v ? ` class="z-${v}"` : ''} data-f="${f}" data-v="${esc(v)}" aria-pressed="${this.e[f] === v}" ${c || this.e[f] === v ? '' : 'disabled'}>${img ? `<img src="${img}" alt="">` : ''}${n}<small>${c}</small></button>`; }).join('')}</div></div>`;
  }
  pintar() {
    pintado = performance.now();
    const e = this.e, tengo = clipsTipo(this.fijo, ...this.tipos), b = buscarClips(tengo, this.q); this.todos = b.l;
    /* con un agente elegido solo se ofrecen los tipos que ese agente usa */
    const suyos = this.tipos.filter(t => tengo.some(c => c.t === t && (!e.a || c.a === e.a)));
    if (e.t && !suyos.includes(e.t)) e.t = '';
    /* lo escrito manda: si no hay nada de ese tipo, busca en todos */
    if (this.q && b.l.length && !this.filtra().length && this.filtra('t').length) e.t = '';
    const l = this.lista = this.filtra(), A = J.agentes[e.a], T = TIPOS[e.t || (this.tipos.length === 1 && this.tipos[0])];
    const conAlgo = new Set(this.todos.filter(c => !e.m || c.m === e.m).map(c => c.a));
    $('.filtros', this.caja).innerHTML =
      (this.fijo ? '' : `<div class="filtro a"><span id="ft-a">Agente</span><div role="group" aria-labelledby="ft-a"><button type="button" data-f="a" data-v="" aria-pressed="${!e.a}">Todos</button>${Object.values(J.agentes).sort((a, b) => a.n.localeCompare(b.n)).map(a => `<button type="button" class="cara" data-f="a" data-v="${esc(a.n)}" aria-pressed="${e.a === a.n}" ${e.a === a.n || conAlgo.has(a.n) ? '' : 'disabled'} aria-label="${esc(a.n)}" title="${esc(a.n)}"><img src="${a.cara}" alt=""></button>`).join('')}</div></div>`) +
      (suyos.length > 1 ? this.fila('t', 'Tipo', [['', 'Todos'], ...suyos.map(t => [t, TIPOS[t][0]])]) : '') +
      (!this.fijo && HUMO[e.a] ? `<div class="filtro"><span>Humos</span><div><a class="btn" href="#/agentes/${encodeURIComponent(e.a)}/humos">Ver la pizarra de humos de ${esc(e.a)}</a></div></div>` : '') +
      this.fila('m', 'Mapa', [['', 'Todos'], ...ROTACION.map(m => [m, m])]) +
      this.fila('m', 'Fuera de rotación', FUERA.map(m => [m, m]), 'fuera') +
      this.fila('z', 'Zona', [['', 'Todas'], ...ZONAS.filter(([z]) => z !== 'C' || e.z === 'C' || this.filtra('z').some(c => c.z === 'C'))]) +
      this.fila('s', 'Bando', [['', 'Ambos'], ['atk', 'Ataque'], ['def', 'Defensa']]) +
      (A ? this.fila('k', 'Habilidad', [['', 'Todas'], ...A.hab.filter(h => this.todos.some(c => c.a === e.a && c.k === h.k)).map(h => [h.k, h.k, h.i])]) : '');
    const sinZona = e.z ? this.filtra('z').filter(c => !c.z).length : 0;
    $('.conteo', this.caja).textContent = l.length ? `${b.parecido ? 'Sin coincidencia exacta. Lo más parecido: ' : ''}${l.length} ${l.length === 1 ? (T ? T[1] : 'clip') : (T ? T[2] + ', cada uno con su clip' : 'clips')}${sinZona ? `. Hay ${sinZona} más que no indican la zona` : ''}` : '';
    $('[data-limpia]', this.caja).hidden = !l.length || !(this.q || e.m || e.k || e.s || e.z || e.t || (!this.fijo && e.a));
    $('.clips', this.caja).innerHTML = l.length ? l.slice(0, this.tope).map((c, i) => `<button type="button" class="clip" data-clip="${i}">${mini(c)}<b>${esc(c.n)}</b><span class="datos">${this.fijo ? '' : esc(c.a) + ' · '}${esc(c.m)}${c.s ? ' · ' + bandoTxt(c.s) : ''}${c.mio ? ' · Mío' : ''}</span></button>`).join('')
      : `<div class="aviso-caja"><h3>${this.q ? `No hay clips para «${esc(this.q)}»` : 'No hay un clip con esta combinación'}</h3><p>${this.q ? 'Prueba con un agente, un mapa o un sitio, por ejemplo «Viper Bind B».' : FUERA.includes(e.m) ? 'Quita los filtros o búscalo en YouTube.' : 'Quita los filtros, o guarda uno tuyo: marcas el punto en el mapa y pegas el enlace del video.'}</p><div class="acciones"><button type="button" class="btn principal" data-limpia>Quitar filtros</button>${FUERA.includes(e.m) ? '' : `<a class="btn" href="#/mapas/${e.m || 'Summit'}/lineups">Agregar mi lineup</a>`}<a class="btn" target="_blank" rel="noopener" href="${buscarYT(`${e.a} ${e.m} ${this.q || (T ? T[1] : 'lineup')} shorts`)}">Buscar en YouTube</a></div></div>`;
    $('.mas', this.caja).innerHTML = l.length > this.tope ? `<button type="button" class="btn" data-mas>Mostrar más (${l.length - this.tope})</button>` : '';
  }
}

/* Visor: reproduce solo el tramo del lineup */
function verClip(lista, i) {
  const d = document.createElement('dialog'); d.className = 'visor'; document.body.append(d);
  const pon = () => {
    const c = lista[i], h = hab(c.a, c.k);
    d.classList.toggle('alto', VERTICAL(c));
    d.innerHTML = `<div class="pantalla"></div><div class="visor-info"><button type="button" class="btn icono cerrar" data-v="x" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      <div class="quien"><img src="${cara(c.a)}" alt=""><span>${esc(c.a)} · ${esc(c.m)}${c.s ? ' · ' + bandoTxt(c.s) : ''}</span></div><h2>${esc(c.n)}</h2>
      ${h ? `<p class="usa"><img src="${h.i}" alt="">${esc(h.n)} <kbd>${h.k}</kbd></p>` : ''}${c.d ? `<p>${esc(c.d)}</p>` : ''}
      <p class="nota">${c.f ? 'Se reproduce solo el tramo de este lineup. ' : ''}Clip de ${esc(c.c)}. <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(c.id)}${c.i ? '&t=' + c.i + 's' : ''}">Ver en YouTube</a></p>
      ${fechaClip(c.p)}
      <button type="button" class="btn principal" data-v="r">Repetir clip</button>
      <div class="acciones"><button type="button" class="btn" data-v="-1" ${i ? '' : 'disabled'}>Anterior</button><button type="button" class="btn" data-v="1" ${i < lista.length - 1 ? '' : 'disabled'}>Siguiente</button></div><p class="nota">${i + 1} de ${lista.length}</p></div>`;
    video();
  };
  const video = () => {
    const c = lista[i];
    $('.pantalla', d).innerHTML = `<iframe title="${esc(c.n)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen src="https://www.youtube-nocookie.com/embed/${esc(c.id)}?autoplay=1&rel=0&playsinline=1${c.i ? '&start=' + c.i : ''}${c.f ? '&end=' + c.f : ''}"></iframe>`;
  };
  /* se quita del documento al cerrar, para que el video no siga sonando */
  const foco = document.activeElement;
  const fuera = () => { removeEventListener('hashchange', fuera); if (d.open) d.close(); d.remove(); foco?.isConnected && foco.focus({ preventScroll: true }); };
  d.onclick = e => {
    const v = e.target.closest('[data-v]')?.dataset.v;
    if (e.target === d || v === 'x') fuera(); else if (v === 'r') video(); else if (v) { i += +v; pon(); ($(`[data-v="${v}"]:not(:disabled)`, d) || $('.principal', d)).focus(); }
  };
  addEventListener('hashchange', fuera);
  d.oncancel = e => { e.preventDefault(); fuera(); };
  d.onclose = fuera;
  pon(); d.showModal();
}

const VistaLineups = {
  montar(caja, [m, texto = '']) {
    caja.innerHTML = `<h1>Lineups</h1><p class="entrada">Lineups de proyectiles, one-ways, muros y setups de centinelas, cada uno con su clip. Los humos están en la pizarra de cada controlador.</p><div id="exp"></div>`;
    new Explorador($('#exp'), { tipo: texto ? '' : 'lineup', texto, mapa: [...ROTACION, ...FUERA].includes(m) ? m : '' });
  }
};
