/* Búsqueda por palabras: sin tildes, en cualquier orden, con términos en inglés y una letra equivocada */
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const IGUAL = { smoke: 'humo', wall: 'muro', trap: 'trampa', trapwire: 'cable', tripwire: 'cable', flash: 'destello', site: 'sitio', main: 'principal', long: 'largo', short: 'corto', garage: 'garaje', link: 'enlace', tower: 'torre', heaven: 'torre', market: 'mercado', garden: 'jardin', window: 'ventana', attack: 'ataque', atk: 'ataque', atacar: 'ataque', defense: 'defensa', def: 'defensa', defender: 'defensa', arrow: 'flecha', dart: 'flecha', cage: 'jaula', unidireccional: 'way' };
const NADA = new Set('de del en el la los las para con y un una'.split(' '));
const partes = s => plano(s).replace(/kay\/?o/g, 'kayo').replace(/one ?way/g, 'one way').split(/[^a-z0-9ñ]+/).filter(Boolean);
const consulta = s => partes(s).filter(w => !NADA.has(w)).map(w => { const r = w.length > 3 ? w.replace(/s$/, '') : w; return IGUAL[w] || IGUAL[r] || r; });
const indices = new Map();
const indice = t => indices.get(t) || (indices.set(t, partes(t)), indices.get(t));
/* una letra de más, de menos, cambiada o dos cruzadas */
const casi = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)); };
/* una letra sola (sitio A, B o C) debe coincidir exacta; el resto, por el comienzo de la palabra */
const coincide = (q, texto, parecido) => { const T = indice(texto); return q.every(w => T.some(t => w.length === 1 ? t === w : t.startsWith(w) || (parecido && w.length > 3 && t.length > 3 && (casi(w, t) || casi(w, t.slice(0, w.length)))))); };
const MOLLY = { Viper: 'C', Brimstone: 'Q', Killjoy: 'C', 'KAY/O': 'C', Phoenix: 'Q', Gekko: 'C' };
const textoClip = c => `${c.a} ${c.m} ${c.n} ${c.t ? TIPOS[c.t][1] : ''} ${hab(c.a, c.k)?.n || ''} ${bandoTxt(c.s)}${MOLLY[c.a] === c.k ? ' molly' : ''}${c.mio ? ' mio' : ''}`;
/* primero exacto; si no hay nada, lo más parecido */
function buscarClips(lista, texto) {
  const q = consulta(texto); if (!q.length) return { l: lista };
  const l = lista.filter(c => coincide(q, textoClip(c)));
  if (l.length) return { l };
  const p = lista.filter(c => coincide(q, textoClip(c), true)); return { l: p, parecido: p.length > 0 };
}
