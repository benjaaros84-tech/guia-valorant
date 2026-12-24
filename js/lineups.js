/* Explorador de lineups: un clip por lineup. Lo usan la sección Lineups y la ficha de cada agente. */
const VERTICAL = c => c.h === 1;
const clipPropio = l => ({ a: l.a, m: l.m, k: l.k, s: l.l, t: 'lineup', n: l.n, d: l.d, id: l.v, i: 0, f: 0, h: 0, c: 'Tu video', mio: 1 });
/* Qué es cada clip, según el agente y la habilidad. Lineup: solo proyectiles que se lanzan con mira fija.
   Lo que no está aquí (impulsos, teletransportes, definitivas…) no es un lineup: solo sale como ejemplo en Habilidades. */
const TIPO = {
  lineup: { Sova: 'QEX', Viper: 'C', Brimstone: 'Q', Killjoy: 'C', 'KAY/O': 'QEC', Fade: 'QE', Gekko: 'CE', Raze: 'E', Phoenix: 'QE', Neon: 'Q', Skye: 'E', Yoru: 'Q', Tejo: 'Q', Deadlock: 'EX', Vyse: 'C', Miks: 'C', Hush: 'QE' },
  humo: { Omen: 'E', Clove: 'E', Astra: 'E', Harbor: 'QE', Viper: 'QE', Miks: 'E', Brimstone: 'E' },
  setup: { Cypher: 'QEC', Chamber: 'C', Killjoy: 'QEX', Deadlock: 'QC', Vyse: 'QE', Veto: 'QE', Sage: 'C' }
};
const tipoDe = (a, k, n = '') => /one-way/i.test(n) ? 'oneway' : !k && a === 'Hush' ? 'lineup' : Object.keys(TIPO).find(t => TIPO[t][a]?.includes(k)) || '';
const TIPOS = { lineup: ['Lineups', 'lineup', 'lineups'], oneway: ['One-ways', 'one-way', 'one-ways'], humo: ['Humos', 'humo', 'humos'], setup: ['Setups', 'setup', 'setups'] };
const clipsTipo = (a, ...t) => clipsDe(a).filter(c => t.includes(c.t));
const clipsDe = a => [...leer('lineups', []).filter(l => l.v && (!a || l.a === a)).map(clipPropio),
  ...[...Object.entries(CLIPS), ...Object.entries(ONEWAYS)].filter(([n]) => !a || n === a).flatMap(([n, l]) => l.map(([m, k, s, t, id, i, f, h, p, c]) => ({ a: n, m, k, s, t: tipoDe(n, k, t), n: t, id, i, f, h, p, c: c || AUTORES[id] || 'YouTube' })))];
/* Los tramos de un mismo video comparten miniatura: se muestran con su mapa y su habilidad */
const mini = c => `<span class="mini-v">${c.f ? `<img class="foto" loading="lazy" src="${J.mapas[c.m].foto}" alt="">${hab(c.a, c.k) ? `<img class="sello" src="${hab(c.a, c.k).i}" alt="">` : ''}<time>${c.f - c.i} s</time>` : `<img loading="lazy"${c.h ? ' class="vert"' : ''} src="https://i.ytimg.com/vi/${esc(c.id)}/hqdefault.jpg" alt="">`}${c.k ? `<kbd>${esc(c.k)}</kbd>` : ''}</span>`;
const bandoTxt = s => ({ atk: 'Ataque', def: 'Defensa' })[s] || '';

const fechaClip = p => !p ? '' : p === '?' ? '<p class="nota">Fecha sin comprobar: puede ser anterior a los cambios de esta zona del mapa.</p>' : `<p class="nota">Publicado en ${new Date(p + '-15').toLocaleDateString('es', { month: 'long', year: 'numeric' })}.</p>`;

class Explorador {
  constructor(caja, { agente = '', mapa = '', tipos = Object.keys(TIPOS), tipo = '', alElegir } = {}) {
    Object.assign(this, { caja, fijo: agente, tipos, e: { a: agente, m: mapa, k: '', s: '', t: tipo }, tope: 24, alElegir });
    caja.innerHTML = `<div class="filtros"></div><p class="conteo" role="status"></p><div class="clips"></div><div class="mas"></div>`;
    caja.onclick = ev => {
      const b = ev.target.closest('[data-f]'), c = ev.target.closest('[data-clip]');
      if (b) { const { f, v } = b.dataset; this.e[f] = v; if (f === 'a') { this.e.k = ''; if (!this.filtra().length) this.e.t = ''; } if (f === 't' && !this.filtra().length) this.e.k = ''; this.tope = 24; this.pintar(); $(`[data-f="${f}"][data-v="${CSS.escape(v)}"]`, caja)?.focus(); if (f === 'm') this.alElegir?.(v); }
      else if (c) verClip(this.lista, +c.dataset.clip);
      else if (ev.target.closest('[data-mas]')) { const n = this.tope; this.tope += 24; this.pintar(); $$('[data-clip]', caja)[n]?.focus(); }
    };
    this.pintar();
  }
  filtra(sin) { const e = this.e; return this.todos.filter(c => ['a', 'm', 'k', 's', 't'].every(f => f === sin || !e[f] || c[f] === e[f])); }
  fila(f, t, ops, id = f) {
    const base = this.filtra(f);
    return `<div class="filtro ${f}"><span id="ft-${id}">${t}</span><div role="group" aria-labelledby="ft-${id}">${ops.map(([v, n, img]) => { const c = v ? base.filter(x => x[f] === v).length : base.length; return `<button type="button" data-f="${f}" data-v="${esc(v)}" aria-pressed="${this.e[f] === v}" ${c || this.e[f] === v ? '' : 'disabled'}>${img ? `<img src="${img}" alt="">` : ''}${n}<small>${c}</small></button>`; }).join('')}</div></div>`;
  }
  pintar() {
    const e = this.e; this.todos = clipsTipo(this.fijo, ...this.tipos);
    const l = this.lista = this.filtra(), A = J.agentes[e.a], T = TIPOS[e.t || (this.tipos.length === 1 && this.tipos[0])];
    $('.filtros', this.caja).innerHTML =
      (this.fijo ? '' : `<div class="filtro a"><span id="ft-a">Agente</span><div role="group" aria-labelledby="ft-a"><button type="button" data-f="a" data-v="" aria-pressed="${!e.a}">Todos</button>${Object.values(J.agentes).sort((a, b) => a.n.localeCompare(b.n)).map(a => `<button type="button" class="cara" data-f="a" data-v="${esc(a.n)}" aria-pressed="${e.a === a.n}" aria-label="${esc(a.n)}" title="${esc(a.n)}"><img src="${a.cara}" alt=""></button>`).join('')}</div></div>`) +
      (this.tipos.length > 1 ? this.fila('t', 'Tipo', [['', 'Todos'], ...this.tipos.map(t => [t, TIPOS[t][0]])]) : '') +
      this.fila('m', 'Mapa', [['', 'Todos'], ...ROTACION.map(m => [m, m])]) +
      this.fila('m', 'Fuera de rotación', FUERA.map(m => [m, m]), 'fuera') +
      (A ? this.fila('k', 'Habilidad', [['', 'Todas'], ...A.hab.filter(h => this.todos.some(c => c.a === e.a && c.k === h.k)).map(h => [h.k, h.k, h.i])]) : '') +
      this.fila('s', 'Bando', [['', 'Ambos'], ['atk', 'Ataque'], ['def', 'Defensa']]);
    $('.conteo', this.caja).textContent = l.length ? `${l.length} ${l.length === 1 ? (T ? T[1] : 'clip') : (T ? T[2] + ', cada uno con su clip' : 'clips')}` : '';
    $('.clips', this.caja).innerHTML = l.length ? l.slice(0, this.tope).map((c, i) => `<button type="button" class="clip" data-clip="${i}">${mini(c)}<b>${esc(c.n)}</b><span class="datos">${this.fijo ? '' : esc(c.a) + ' · '}${esc(c.m)}${c.s ? ' · ' + bandoTxt(c.s) : ''}${c.mio ? ' · Mío' : ''}</span></button>`).join('')
      : `<div class="aviso-caja"><h3>No hay un clip con esta combinación</h3><p>${FUERA.includes(e.m) ? 'Quita un filtro o búscalo en YouTube.' : 'Quita un filtro, o guarda uno tuyo: marcas el punto en el mapa y pegas el enlace del video.'}</p><div class="acciones">${FUERA.includes(e.m) ? '' : `<a class="btn" href="#/mapas/${e.m || 'Summit'}/lineups">Agregar mi lineup</a>`}<a class="btn" target="_blank" rel="noopener" href="${buscarYT(`${e.a} ${e.m} ${T ? T[1] : 'lineup'} shorts`)}">Buscar en YouTube</a></div></div>`;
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
  montar(caja, [m]) {
    caja.innerHTML = `<h1>Lineups</h1><p class="entrada">Lineups de proyectiles, one-ways, humos y setups de centinelas, cada uno con su clip.</p><div id="exp"></div>`;
    new Explorador($('#exp'), { tipo: 'lineup', mapa: [...ROTACION, ...FUERA].includes(m) ? m : '' });
  }
};
