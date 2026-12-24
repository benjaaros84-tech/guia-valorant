/* Búsqueda por palabras: sin tildes, en cualquier orden, con términos en inglés y una letra equivocada */
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const IGUAL = { smoke: 'humo', wall: 'muro', trap: 'trampa', trapwire: 'cable', tripwire: 'cable', flash: 'destello', site: 'sitio', main: 'principal', long: 'largo', short: 'corto', garage: 'garaje', link: 'enlace', tower: 'torre', heaven: 'torre', market: 'mercado', garden: 'jardin', window: 'ventana', attack: 'ataque', atk: 'ataque', atacar: 'ataque', defense: 'defensa', def: 'defensa', defender: 'defensa', arrow: 'flecha', dart: 'flecha', cage: 'jaula', unidireccional: 'way', medio: 'mid', middle: 'mid' };
/* Zona a la que va cada clip o humo: A, B, C o Mid. Sale del nombre; LUGAR cubre los sitios que no la dicen */
const ZONAS = [['A', 'A'], ['B', 'B'], ['C', 'C'], ['Mid', 'Medio']];
const LUGAR = {
  Summit: { Fuente: 'Mid', Curva: 'Mid' }, Bind: { Ventana: 'B' }, Haven: { Garaje: 'Mid', 'Puerta de Garaje': 'Mid', Alcantarilla: 'A' },
  Lotus: { 'Árbol': 'A', 'Raíces': 'A', Grava: 'C' }, Sunset: { 'Entrada a Patio': 'Mid', 'Entrada a Mercado': 'B', Tejado: 'Mid' }, Abyss: { Pasarela: 'Mid', Codo: 'Mid' },
  Ascent: { Pasarela: 'Mid', Enlace: 'Mid' }, Split: { Rampas: 'A', 'Salida de Garaje': 'B' }, Icebox: { Verde: 'B', Amarillo: 'B', Cinta: 'A', Azul: 'Mid' },
  Breeze: { Arcos: 'B', Esquina: 'B' }, Fracture: { 'Caída': 'A', Arcadia: 'B' }, Pearl: { Arte: 'A' }
};
const zonaDe = (mapa, nombre) => {
  const t = nombre.replace(/^[^:]*: /, '').replace(/ desde .*/, '').replace(/,.*/, '');
  if (/\bMid\b/.test(t)) return 'Mid';
  const z = t.match(/(?:^|[\s(])([ABC])(?=$|[\s),])/); if (z) return z[1];
  const l = LUGAR[mapa] || {}; return l[Object.keys(l).find(k => t.startsWith(k))] || '';
};
/* en los humos manda el objetivo del grupo: «Entrar a B», «Tomar Mid» */
const zonaHumo = (mapa, set, punto) => (set.match(/^Entrar a ([ABC])$/) || [])[1] || (/^(Tomar|Cortar) Mid/.test(set) ? 'Mid' : zonaDe(mapa, punto));
const NADA = new Set('de del en el la los las para con y un una ir van voy vamos hacia desde'.split(' '));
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
/* separa la zona de lo escrito: «flecha sova b site» es zona B y «flecha sova» */
function partirZona(q) {
  const l = q.filter((w, i) => !(w === 'a' && ['mid', 'a', 'b', 'c'].includes(q[i + 1])));
  const w = l.filter(x => /^(mid|[abc])$/.test(x)).at(-1);
  return { z: w ? (w === 'mid' ? 'Mid' : w.toUpperCase()) : '', resto: w ? l.filter(x => x !== w && x !== 'sitio') : l };
}
/* primero exacto y con la zona de destino; si no hay nada, lo más parecido */
function buscarClips(lista, texto) {
  const q = consulta(texto); if (!q.length) return { l: lista };
  const { z, resto } = partirZona(q);
  for (const parecido of [false, true]) {
    let l = z ? lista.filter(c => c.z === z && coincide(resto, textoClip(c), parecido)) : [];
    if (!l.length) l = lista.filter(c => coincide(q, textoClip(c), parecido));
    if (l.length) return { l, parecido };
  }
  return { l: [] };
}
