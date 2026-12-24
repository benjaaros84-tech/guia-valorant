/* Sección Cómo jugar */
const VistaGuia = {
  t: 'base',
  temas: [['base', 'La ronda'], ['mira', 'Mira y ángulos'], ['eco', 'Economía'], ['lectura', 'Leer el mapa']],
  montar(caja, [t]) {
    this.t = this.temas.some(x => x[0] === t) ? t : 'base';
    caja.innerHTML = `<div class="cabeza"><h1>Cómo jugar</h1><nav class="pestanas" aria-label="Temas">${this.temas.map(([k, n]) => `<a href="#/jugar/${k}" ${k === this.t ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav></div><div id="tema"></div>`;
    this[this.t]($('#tema'));
  },
  videos: k => `<section class="bloque"><h2>Videos</h2><div class="videos">${VIDEOS_GUIA[k].map(tarjetaVideo).join('')}</div></section>`,
  base(c) {
    let i = 0;
    c.innerHTML = `<p class="idea">Cada ronda tiene cinco momentos. Pulsa uno para ver qué toca hacer y qué error evitar.</p><div class="linea" role="group" aria-label="Momentos de la ronda">${RONDA.map((r, n) => `<button data-i="${n}"><b>${r.t}</b><span>${r.s}</span></button>`).join('')}</div><div id="momento" class="momento" aria-live="polite"></div>
      <section class="bloque"><h2>Los cuatro roles</h2><div class="roles">${Object.entries(ROLES).map(([r, d]) => `<div><div class="mini">${Object.values(J.agentes).filter(a => a.rol === r).slice(0, 5).map(a => `<img src="${a.cara}" alt="">`).join('')}</div><h3>${r}</h3><p>${d}</p></div>`).join('')}</div></section>${this.videos('base')}`;
    const p = () => { $$('[data-i]', c).forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('#momento').innerHTML = `<p>${RONDA[i].d}</p><p class="malo"><b>Error común.</b> ${RONDA[i].e}</p>`; };
    $$('[data-i]', c).forEach(b => b.onclick = () => { i = +b.dataset.i; p(); }); p();
  },
  mira(c) {
    c.innerHTML = `<div class="demo"><div><h2>Corta el ángulo por partes</h2><p>Mueve el control. Si abres poco a poco, ves a un rival cada vez. Si sales de golpe, los tres te ven a la vez.</p>
      <label>Cuánto te abres<input type="range" id="abre" min="0" max="100" value="22"></label><p id="res" class="resultado" aria-live="polite"></p></div><svg id="angulo" viewBox="0 0 120 90" role="img" aria-label="Vista superior de una esquina con tres rivales"></svg></div>
      <section class="bloque tres"><div><h3>Altura de cabeza</h3><p>La mira viaja siempre a la altura de una cabeza, no al suelo. Usa cajas y marcos de puertas como referencia.</p></div><div><h3>Párate antes de disparar</h3><p>Suelta la tecla o pulsa la contraria un instante. El primer disparo solo es fiable con el cuerpo quieto.</p></div><div><h3>Asomo con apoyo</h3><p>Si vas segundo, sal medio segundo después. Tu trabajo es intercambiar, no llegar a la vez.</p></div></section>${this.videos('mira')}`;
    const E = [[108, 12], [88, 12], [69, 12]];
    const p = () => {
      const v = +$('#abre').value, P = [26 + v * .37, 80], esq = [62, 53], dx = esq[0] - P[0], dy = esq[1] - P[1], borde = [P[0] + dx * (P[1] / -dy), 0];
      /* visible si el rival queda a la derecha de la línea jugador-esquina */
      const ve = E.map(e => (dx * (e[1] - P[1]) - dy * (e[0] - P[0])) > 0), n = ve.filter(Boolean).length;
      $('#angulo').innerHTML = `<rect class="piso" width="120" height="90"/><path class="vision" d="M${P} L${borde} ${borde[0] < 120 ? 'L120 0' : ''} L${Math.max(120, borde[0])} 80 Z"/><rect class="muro" x="0" y="44" width="62" height="9"/><line class="linea-v" x1="${P[0]}" y1="${P[1]}" x2="${borde[0]}" y2="0"/>${E.map((e, i) => `<circle class="${ve[i] ? 'visto' : 'oculto'}" cx="${e[0]}" cy="${e[1]}" r="3.4"/>`).join('')}<circle class="yo" cx="${P[0]}" cy="${P[1]}" r="3.8"/>`;
      $('#res').textContent = ['Nadie te ve y tú tampoco ves a nadie.', 'Un solo rival a la vista: el duelo que quieres.', 'Dos rivales a la vez. Retrocede o pide un flash.', 'Los tres te ven. Aquí se pierde la mayoría de entradas.'][n];
    };
    $('#abre').oninput = p; p();
  },
  eco(c) {
    c.innerHTML = `<div class="demo"><form class="form" id="eco"><h2>¿Qué compro?</h2>
      <label>Tus créditos: <output id="cr"></output><input type="range" name="c" min="0" max="9000" step="100" value="2400"></label>
      <label>Resultado de la ronda anterior<select name="r"><option value="1">Perdimos (1.ª seguida)</option><option value="2">Perdimos (2.ª seguida)</option><option value="3">Perdimos (3.ª o más)</option><option value="0">Ganamos</option></select></label>
      <label>Tu equipo<select name="e"><option value="pobre">La mayoría no llega a compra completa</option><option value="rico">La mayoría puede comprar completo</option></select></label>
      <label class="check"><input type="checkbox" name="u"> Es la última ronda de la mitad o punto de partido</label></form><div id="ecoR" class="aviso-caja" aria-live="polite"></div></div>
      <section class="bloque"><h2>Números para recordar</h2><table><tbody><tr><th>Ganar la ronda</th><td>3.000</td></tr><tr><th>Perder: 1.ª, 2.ª, 3.ª seguida</th><td>1.900 / 2.400 / 2.900</td></tr><tr><th>Cada baja</th><td>200</td></tr><tr><th>Plantar la Spike</th><td>300</td></tr><tr><th>Fusil con escudo pesado</th><td>3.900</td></tr><tr><th>Máximo acumulado</th><td>9.000</td></tr></tbody></table></section>${this.videos('eco')}`;
    const f = $('#eco'), num = n => n.toLocaleString('es-CL', { useGrouping: 'always' });
    const p = () => {
      const cr = +f.c.value, r = +f.r.value; $('#cr').textContent = num(cr);
      const prox = Math.min(9000, cr + [1900, 1900, 2400, 2900][Math.min(3, r + 1)]);
      let t, d;
      if (f.u.checked) [t, d] = ['Gasta todo', 'No hay siguiente ronda que financiar. Compra lo mejor que alcances y ayuda a quien le falte.'];
      else if (cr >= 3900 && f.e.value === 'rico') [t, d] = ['Compra completa', 'Fusil, escudo pesado y habilidades. Si te sobra, compra para un compañero.'];
      else if (cr >= 3900) [t, d] = ['Espera a tu equipo', 'Puedes comprar, pero solo no ganas la ronda. Guarda para la próxima o cómprale a quien esté cerca de llegar.'];
      else if (f.e.value === 'rico' && cr >= 2000) [t, d] = ['Pide ayuda o compra a medias', 'El equipo va completo. Pide un arma y pon tú el escudo y las habilidades.'];
      else if (prox >= 3900) [t, d] = ['Ahorra', `Gasta como máximo ${num(Math.max(0, Math.floor((prox - 3900) / 50) * 50))}. Incluso si pierdes, la próxima ronda compras completo.`];
      else [t, d] = ['Ahorra todo', 'Ni guardando llegas a una compra completa. Busca plantar o una baja para acercarte.'];
      $('#ecoR').innerHTML = `<h2>${t}</h2><p>${d}</p><p class="nota">Si pierdes sin gastar nada: ${num(prox)} créditos en la próxima ronda, sin contar bajas ni planta.</p>`;
    };
    f.oninput = p; f.onsubmit = e => e.preventDefault(); p();
  },
  lectura(c) {
    c.innerHTML = `<div class="demo"><ol class="reglas">${LECTURA.map(l => `<li><h3>${l.t}</h3><p>${l.d}</p></li>`).join('')}</ol><div class="aviso-caja"><h2>Llévalo al mapa</h2><p>Aprende las ubicaciones con el quiz y después toma decisiones en el simulador.</p><div class="acciones"><a class="btn principal" href="#/coach/simulador">Abrir el simulador</a><a class="btn" href="#/mapas">Practicar ubicaciones</a></div></div></div>${this.videos('humos')}`;
  }
};
