/* Utilidades compartidas: datos del juego, almacenamiento y dibujo del mapa. */
const API = 'https://valorant-api.com/v1/';
const J = { mapas: {}, agentes: {}, armas: {} };
const TECLA = { Ability1: 'Q', Ability2: 'E', Grenade: 'C', Ultimate: 'X' };
const ROTACION = ['Summit', 'Bind', 'Haven', 'Lotus', 'Sunset', 'Abyss', 'Corrode'];
/* Fuera de la rotación competitiva: solo tienen lineups */
const FUERA = ['Ascent', 'Split', 'Icebox', 'Breeze', 'Fracture', 'Pearl'];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const limpiar = s => String(s || '').replace(/<[^>]*>/g, '').trim();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const guardar = (k, v) => {
  try { localStorage.setItem('pizarra.' + k, JSON.stringify(v)); return true; }
  catch { avisar('No queda espacio en este navegador. Exporta o borra algo y vuelve a intentar.'); return false; }
};
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('pizarra.' + k)) ?? d; } catch { return d; } };
let tAviso;
function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), 3600); }

async function pedir(ruta) {
  const r = await fetch(API + ruta);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return (await r.json()).data;
}
async function cargarJuego() {
  const cache = leer('juego');
  if (cache && cache.v === 2 && Date.now() - cache.t < 3 * 864e5) return Object.assign(J, cache.j);
  try {
    const [mapas, agentes, armas] = await Promise.all([pedir('maps?language=es-MX'), pedir('agents?isPlayableCharacter=true&language=es-MX'), pedir('weapons?language=es-MX').catch(() => [])]);
    for (const w of armas) if (w.shopData) J.armas[w.displayName] = { i: w.displayIcon, c: w.shopData.cost };
    for (const m of mapas) {
      if (!m.tacticalDescription || !m.callouts || !m.displayIcon) continue;
      const corrige = MAPAS[m.displayName]?.corrige || {};
      J.mapas[m.displayName] = {
        img: m.displayIcon, foto: m.listViewIcon, splash: m.splash,
        sitios: m.callouts.map(c => {
          const id = c.superRegionName + '/' + c.regionName, z = corrige[id];
          return { id, r: c.superRegionName, n: c.regionName,
            x: z ? z[0] : 100 * (c.location.y * m.xMultiplier + m.xScalarToAdd),
            y: z ? z[1] : 100 * (c.location.x * m.yMultiplier + m.yScalarToAdd) };
        })
      };
    }
    for (const a of agentes) J.agentes[a.displayName] = {
      n: a.displayName, rol: a.role.displayName, cara: a.displayIcon, retrato: a.fullPortrait, d: a.description, fondo: a.background, rolI: a.role.displayIcon, col: a.backgroundGradientColors?.[0]?.slice(0, 6), col2: a.backgroundGradientColors?.[2]?.slice(0, 6),
      hab: a.abilities.filter(h => TECLA[h.slot]).map(h => ({ k: TECLA[h.slot], n: h.displayName, d: limpiar(h.description), i: h.displayIcon }))
        .sort((p, q) => 'QECX'.indexOf(p.k) - 'QECX'.indexOf(q.k))
    };
    guardar('juego', { v: 2, t: Date.now(), j: J });
  } catch (e) {
    if (cache?.j) return Object.assign(J, cache.j);
    throw e;
  }
}
const hab = (a, k) => J.agentes[a]?.hab.find(h => h.k === k);
const cara = a => J.agentes[a]?.cara || '';
/* nombre con su zona: «A Principal», «Sitio B», «Mid Superior» */
const llamada = s => s.n === 'Aparición' ? (s.r === 'Defensores' ? 'Base defensora' : 'Base atacante') : !/^([ABC]|Mid)$/.test(s.r) ? s.n : s.n === 'Sitio' ? 'Sitio ' + s.r : s.r + ' ' + s.n;
/* separa en vertical los nombres que se pisan */
function acomodar(sitios) {
  const l = sitios.map(s => ({ s, t: llamada(s), x: s.x, y: s.y })), ancho = o => o.t.length * .98;
  for (let v = 0; v < 12; v++) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i], b = l[j], dy = b.y - a.y;
    if (Math.abs(a.x - b.x) < (ancho(a) + ancho(b)) / 2 && Math.abs(dy) < 2.3) { const k = (2.3 - Math.abs(dy)) / 2 * (dy < 0 ? -1 : 1); a.y -= k; b.y += k; }
  }
  /* que no se corten en los bordes del plano */
  for (const o of l) o.x = Math.max(ancho(o) / 2, Math.min(100 - ancho(o) / 2, o.x));
  return l;
}

/* ---------- Mapa SVG (100 x 100) ---------- */
function crearMapa(caja, nombre, op = {}) {
  const m = J.mapas[nombre];
  caja.innerHTML = `<svg class="mapa" viewBox="0 0 100 100" role="img" aria-label="Minimapa de ${esc(nombre)}">
    <defs><marker id="punta" viewBox="0 0 6 6" refX="4.6" refY="3" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse"><path d="M0 0 6 3 0 6Z" fill="context-stroke"/></marker>
    <clipPath id="cr" clipPathUnits="objectBoundingBox"><rect width="1" height="1" rx=".5"/></clipPath></defs>
    <image href="${m.img}" width="100" height="100"/><g data-c="zonas"></g><g data-c="nombres"></g><g data-c="humos"></g><g data-c="lineas"></g><g data-c="fichas"></g><g data-c="extra"></g></svg>`;
  const svg = $('svg', caja);
  const capa = n => $(`[data-c=${n}]`, svg);
  const mapa = {
    svg, capa,
    punto(e) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [Math.max(0, Math.min(100, p.x)), Math.max(0, Math.min(100, p.y))].map(v => +v.toFixed(1)); },
    nombres(ver) { capa('nombres').innerHTML = ver ? acomodar(m.sitios).map(o => `<text class="lugar z-${/^([ABC]|Mid)$/.test(o.s.r) ? o.s.r : 'base'}${o.s.n === 'Sitio' ? ' sitio' : ''}" x="${o.x}" y="${o.y}">${esc(o.t)}</text>`).join('') : ''; },
    limpiar() { ['zonas', 'humos', 'lineas', 'fichas', 'extra'].forEach(c => capa(c).innerHTML = ''); }
  };
  mapa.nombres(op.nombres);
  return mapa;
}
const svgHumo = (x, y, i, t) => `<g class="humo"${t ? ` data-t="${esc(t)}"` : ''} style="--i:${i || 0}"><circle cx="${x}" cy="${y}" r="3.9"/>${typeof i === 'number' && t ? `<text x="${x}" y="${y}">${i + 1}</text>` : ''}</g>`;
const svgFicha = (a, x, y, bando = 'a', attr = '') => `<g class="ficha ${bando === 'e' ? 'enemigo' : 'aliado'}" transform="translate(${x} ${y})" ${attr}><title>${esc(a)}${bando === 'e' ? ' (rival)' : ''}</title><circle r="2.65"/><image href="${cara(a)}" x="-2.3" y="-2.3" width="4.6" height="4.6" clip-path="url(#cr)"/></g>`;
const svgSpike = (x, y) => `<g class="spike" transform="translate(${x} ${y})"><title>Spike</title><path d="M0-2.4 2 0 0 2.4-2 0Z"/></g>`;
const svgUtil = ([a, k, x1, y1, x2, y2]) => `<g class="util"><title>${esc(a)}: ${esc(hab(a, k)?.n || k)}</title><path pathLength="1" d="M${x1} ${y1} Q${(x1 + x2) / 2 + (y2 - y1) * .16} ${(y1 + y2) / 2 - (x2 - x1) * .16} ${x2} ${y2}" marker-end="url(#punta)"/><g transform="translate(${x2} ${y2})"><rect x="-2.3" y="-2.3" width="4.6" height="4.6" rx="1"/><image href="${hab(a, k)?.i || ''}" x="-1.7" y="-1.7" width="3.4" height="3.4"/></g></g>`;

/* ---------- Videos: la miniatura carga primero, el reproductor solo al pulsar ---------- */
const idVideo = u => (String(u).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || String(u).match(/^([\w-]{11})$/) || [])[1];
const tarjetaVideo = ([id, t, autor]) => `<figure class="video"><button type="button" data-video="${esc(id)}" aria-label="Reproducir: ${esc(t)}"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt=""><span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></button><figcaption><b>${esc(t)}</b><span>${esc(autor || '')} · <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(id)}">Ver en YouTube</a></span></figcaption></figure>`;
const buscarYT = q => `https://www.youtube.com/results?search_query=${encodeURIComponent('valorant ' + q)}`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-video]');
  if (!b) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0`;
  f.title = b.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  b.replaceWith(f);
});
const pestanas = (lista, activa, attr) => `<div class="pestanas" role="group">${lista.map(([k, n]) => `<button type="button" ${attr}="${k}" aria-pressed="${k === activa}">${n}</button>`).join('')}</div>`;
const lado = l => `<span class="lado ${l}">${l === 'atk' ? 'Ataque' : 'Defensa'}</span>`;
