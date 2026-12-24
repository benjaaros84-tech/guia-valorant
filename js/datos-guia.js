window.VIDEOS_GUIA = {
  base: [["Zh2oN9ZHXdQ", "Guía para principiantes", "Peps Manzur"], ["hXhJuUzOsds", "Qué agente y qué rol jugar", "Outshot"], ["kDOIxugUBUA", "Cómo usar cada agente", "Babycocreta Valorant"]],
  mira: [["IBgGYuzgrvE", "Colocación de mira: deja de apuntar al suelo", "Ernezt3d"], ["k1SdITbJtlA", "Mejora tu posicionamiento de mira", "Oscar Molina Garcia"], ["4SXSwOAFKz0", "Cómo mejorar: consejos y sensibilidad", "Ernezt3d"]],
  eco: [["q2U2HXjXfAo", "Así funciona la economía", "ARESHIGA"], ["Dg3K-MQ6iZA", "¿Qué comprar? Guía de economía", "Outshot"], ["3ybfmGy5Wv8", "Lo que hace diferente tu economía", "MrFreezer"]],
  humos: [["_WnCizVfP-8", "La forma correcta de poner humos", "CaniusYT"], ["lO2G2Zj03Ho", "Humos avanzados en todos los mapas", "Berate"]]
};
window.RONDA = [
  { t: "Compra", s: "30 s", d: "Decidan juntos: compra completa, forzada o ahorro. Digan el plan en una frase y quién entra primero.", e: "Comprar cada uno por su cuenta." },
  { t: "Primer contacto", s: "0:00 a 0:25", d: "Busca información barata: utilidad, sonido, un asomo corto. Todavía no hay que ganar nada.", e: "Tomar un duelo seco sin nadie que intercambie." },
  { t: "Control", s: "0:25 a 1:00", d: "Ocupen el espacio que da opciones, como Mid o Garaje. Cuenta a quién has visto y dónde falta gente.", e: "Quedarse quieto con todo el mapa libre." },
  { t: "Ejecución", s: "1:00 a 1:30", d: "Humos, luego flash o aturdimiento, luego entrada. Todo dentro de unos tres segundos.", e: "Usar los humos y esperar a que casi se acaben." },
  { t: "Post-plant", s: "45 s", d: "Sal del sitio y crucen miras. El tiempo está de tu lado: que sea el rival quien busque la pelea.", e: "Asomarse a cazar bajas con ventaja." }
];
window.LECTURA = [
  { t: "Cuenta cabezas", d: "Si viste a tres en A, B tiene como mucho dos. Actualiza ese número con cada baja, humo y paso." },
  { t: "Lee la utilidad", d: "Dos humos y un flash suelen ser una ejecución. Un humo suelto suele ser control o engaño." },
  { t: "Mira el minimapa cada vez que estés a salvo", d: "Tras cada recarga o rotación, una mirada: dónde están los tuyos y qué zona no mira nadie." },
  { t: "Rota por información, no por miedo", d: "Un ruido mueve a uno. La Spike vista o tres rivales confirmados mueven a todos." },
  { t: "Recuerda la ronda anterior", d: "La mayoría repite lo que funcionó y cambia lo que falló dos veces. Anota patrones por jugador." }
];
/* Simulador: s = ficha en el mapa [agente, x, y, bando] */
window.ESCENARIOS = [
  { m: "Haven", l: "def", t: "Ruido en C, nadie visto en A", d: "Eres Chamber en A, solo. Oyes dos pasos y un humo en C Largo. Queda 1:10 y la Spike no ha aparecido.", s: [["Chamber", 40, 17, "a"], ["Sova", 38, 78, "a"], ["Omen", 39.5, 50, "a"]], h: [[55, 84]], o: [
    ["Rotar ya a C", 0, "Dos pasos y un humo no son una ejecución. Dejas A vacío con más de un minuto por jugar."],
    ["Quedarte y pedir confirmación", 1, "Correcto. Quien está en B puede acercarse primero, porque tiene el camino corto. Tú te mueves cuando se vea la Spike o a tres rivales."],
    ["Empujar A Largo para flanquear", 0, "Puede salir bien, pero sin información te juegas el sitio entero en un duelo."]] },
  { m: "Bind", l: "atk", t: "4 contra 3 con la Spike plantada", d: "Plantaron en B mirando a Largo. Quedan 25 segundos y tienes la Mordedura de Viper.", s: [["Viper", 19, 53, "a"], ["Raze", 31, 43, "a"], ["Fade", 24, 43, "a"], ["Yoru", 40, 55, "a"], ["Sage", 28, 20, "e"]], sp: [27, 30], o: [
    ["Entrar los cuatro y cerrar la ronda", 0, "Das tres duelos individuales a un rival que necesita exactamente eso."],
    ["Mantener la posición y lanzar al oír la desactivación", 1, "Correcto. Con ventaja y tiempo a favor, el rival tiene que salir. La Mordedura gana los segundos que faltan."],
    ["Lanzar la Mordedura de inmediato", 0, "Se acaba antes de que alguien toque la Spike y ya no tendrás con qué frenarla."]] },
  { m: "Sunset", l: "atk", t: "Mid es tuyo", d: "Ganaron Patio sin bajas. Queda 1:00, van 5 contra 5 y dos compañeros esperan en B Principal.", s: [["Neon", 47, 50, "a"], ["Fade", 44, 53, "a"], ["Omen", 40, 64, "a"], ["Sage", 14, 65, "a"], ["Chamber", 18, 66, "a"]], o: [
    ["Volver todos a B Principal", 0, "Regalas el espacio que acabas de ganar y atacas por un solo embudo."],
    ["Dividir B: tres por Mercado, dos por Principal", 1, "Correcto. Humo en Boba y salida simultánea. La defensa no puede mirar los dos lados."],
    ["Empujar hacia la base defensora", 0, "Avanzas sin objetivo y te separas de la Spike."]] },
  { m: "Summit", l: "def", t: "El muro de B", d: "Escuchas a dos en B Principal con 1:20 en el reloj. Tu muro sigue arriba.", s: [["Sage", 15, 33, "a"], ["Fade", 28, 32, "a"], ["Omen", 48, 31.5, "a"]], o: [
    ["Bajar el muro ahora mismo", 0, "Es para toda la ronda. Si era un engaño, el rival ya sabe qué camino queda abierto."],
    ["Retrasar con utilidad y guardar el muro", 1, "Correcto. Ralentiza, cuenta cuántos son y usa el muro cuando la ejecución sea real."],
    ["Irte del sitio en silencio", 0, "Ceder puede ser válido, pero sin avisar ni retrasar regalas una planta gratis."]] },
  { m: "Lotus", l: "def", t: "Suena la puerta de A", d: "La puerta giratoria de A se mueve. No hay utilidad ni pasos después.", s: [["Raze", 84, 38, "a"], ["Chamber", 75, 33, "a"], ["Omen", 56, 36, "a"], ["Fade", 34, 40, "a"], ["Viper", 15, 38, "a"]], o: [
    ["Llamar a tres a A", 0, "Una puerta es el engaño más barato de Lotus."],
    ["Avisar, mantener posiciones y buscar información", 1, "Correcto. Raze puede mandar su Bumbot a mirar. B sigue siendo el sitio que más rápido castiga una rotación de más."],
    ["Ignorarlo por completo", 0, "Es información. Basta con decirlo y comprobarlo."]] },
  { m: "Corrode", l: "atk", t: "Economía rota", d: "Perdieron la ronda anterior. El equipo tiene 1.900, 2.100, 2.400, 1.700 y 4.800 créditos. La siguiente ronda no es la última.", s: [["Omen", 90, 48, "a"], ["Viper", 88, 52, "a"], ["Fade", 92, 53, "a"], ["Waylay", 87, 46, "a"], ["Vyse", 93, 47, "a"]], o: [
    ["Cada quien compra lo que alcance", 0, "Dos rondas malas seguidas: ni ganas esta ni llegas completo a la próxima."],
    ["Ahorrar juntos y jugar por la planta", 1, "Correcto. Pistolas, entrada en grupo y plantar por el bono. La siguiente ronda compran los cinco."],
    ["Que compre solo quien tiene 4.800", 0, "Su fusil acabará en manos del rival. Mejor que lo guarde o que ayude en la siguiente ronda."]] },
  { m: "Abyss", l: "atk", t: "Dos contra dos sin prisa", d: "Quedan 50 segundos, tienes la Spike en A Vestíbulo y tu compañera está en Mid. No se sabe dónde están los rivales.", s: [["Omen", 80, 24, "a"], ["Waylay", 58, 53, "a"]], sp: [80, 24], o: [
    ["Entrar solo a A mientras ella mira Mid", 0, "Dos duelos separados. Con 50 segundos todavía puedes juntarte."],
    ["Juntarse por Ducto y Principal, y salir a la vez", 1, "Correcto. Humo en Vigilancia y pinza: si cae uno, el otro intercambia."],
    ["Esperar quietos a que se muevan", 0, "El reloj juega para la defensa hasta que plantas."]] },
  { m: "Bind", l: "def", t: "Retake dos contra tres", d: "Plantaron en A. Quedan 35 segundos y tu compañero llega en 4.", s: [["Omen", 62, 24, "a"], ["Jett", 50, 18, "a"], ["Raze", 81, 43, "e"], ["Yoru", 63, 44, "e"], ["Viper", 77, 60, "e"]], sp: [73, 32], o: [
    ["Entrar ya para no perder tiempo", 0, "Llegas solo contra tres miras. Cuatro segundos sí los tienes."],
    ["Esperar, tapar Corto y entrar juntos", 1, "Correcto. El humo deja fuera a un rival y conviertes un dos contra tres en un dos contra dos."],
    ["Guardar las armas", 0, "Puede ser correcto con poco tiempo o sin utilidad. Aquí tienes humo, compañero y 35 segundos."]] }
];
window.HABITOS = [
  { k: "primeras", q: "Muero de los primeros sin que nadie me intercambie", p: "Entradas con apoyo", pl: ["Antes de asomarte, di quién va contigo. Si nadie contesta, no te asomes.", "10 minutos de Deathmatch entrando siempre desde cobertura.", "En la repetición: anota cada muerte en los primeros 30 segundos y si alguien estaba a dos segundos."], m: "Máximo 2 muertes sin intercambio en la primera mitad" },
  { k: "mira", q: "Mi mira está baja o en la pared cuando aparece alguien", p: "Colocación de mira", pl: ["5 minutos recorriendo un mapa vacío con la mira a la altura de la cabeza.", "Deathmatch con Sheriff o Guardian, buscando solo el primer disparo.", "Separa la mira de la esquina lo justo para reaccionar."], m: "10 minutos diarios, 5 días" },
  { k: "mov", q: "Disparo mientras me muevo o rocío a larga distancia", p: "Parar y disparar", pl: ["Practica moverte, frenar y disparar una vez en el campo de tiro.", "A larga distancia: ráfagas de una a tres balas y reposicionarse.", "En partida, mira si tus fallos ocurren en movimiento."], m: "50 repeticiones de frenado al día" },
  { k: "util", q: "Termino la ronda con habilidades sin usar", p: "Utilidad con propósito", pl: ["Elige en la compra para qué sirve cada habilidad esta ronda.", "Usa la primera antes del primer duelo.", "Aprende dos lineups útiles por mapa, no veinte."], m: "Morir con 1 habilidad o menos" },
  { k: "mapa", q: "No miro el minimapa o me sorprenden por la espalda", p: "Lectura de mapa", pl: ["Mira el minimapa tras cada recarga y cada rotación.", "Di en voz alta cuántos rivales faltan por ver.", "Haz el quiz de ubicaciones de un mapa hasta acertar 9 de 10."], m: "Una mirada cada 5 segundos en zona segura" },
  { k: "eco", q: "Compro distinto que mi equipo", p: "Economía en equipo", pl: ["Revisa los créditos de todos antes de comprar.", "Usa la calculadora de esta guía en 5 partidas.", "Si ahorran, ahorra; si fuerzan, fuerza."], m: "Cero compras en solitario" },
  { k: "com", q: "No hablo o doy información larga", p: "Comunicación corta", pl: ["Formato: cuántos, dónde, qué daño. «Dos en Garaje, uno herido».", "Al morir: una frase y silencio.", "Propón un plan por ronda en la fase de compra."], m: "Un plan dicho en cada compra" },
  { k: "post", q: "Pierdo rondas con la Spike ya plantada", p: "Jugar el tiempo", pl: ["Al plantar, sal del sitio y busca una mira cruzada.", "No busques bajas si tienes ventaja numérica.", "Guarda una habilidad para la desactivación."], m: "Ganar 7 de cada 10 post-plants" },
  { k: "tilt", q: "Juego peor después de perder dos rondas", p: "Control emocional", pl: ["Respira y di una sola cosa para mejorar en la próxima ronda.", "Pausa de 10 minutos tras dos derrotas seguidas.", "Silencia a quien te distrae sin discutir."], m: "Parar tras 2 derrotas seguidas" }
];
