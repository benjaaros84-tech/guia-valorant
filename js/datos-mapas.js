/* Coordenadas en % del minimapa oficial (0,0 = esquina superior izquierda).
   humos.p = [x, y, qué tapa]
   jugadas.pasos.m = recorrido de cada agente: { Agente: [[x,y], ...] } (parte de su última posición)
   jugadas.pasos.h = humos activos; .u = utilidad [agente, tecla, xDesde, yDesde, xHasta, yHasta] */
window.MAPAS = {
Summit: {
  idea: "Tres carriles y tres muros que se bajan una sola vez por ronda (A, Mid y B). Quien controla Fuente elige cuándo y dónde se parte el mapa.",
  corrige: { "Atacantes/Aparición": [49, 90] },
  zonas: [
    { n: "Fuente (Mid)", p: [50.5, 55.5], q: "ambos", d: "El cruce del mapa. Desde aquí el ataque amenaza Enlace A por Curva y Enlace B por Inferior. No la pelees a pie: entra con humo, flash o información." },
    { n: "Ventana (Mid)", p: [48, 31.5], q: "def", d: "Posición defensiva que mira Mid Inferior. Si nadie la limpia, cualquier avance por el centro se corta aquí." },
    { n: "Enlace A", p: [65, 36], q: "ambos", d: "La segunda entrada a A. Un ataque que solo llega por Principal se enfrenta a todos los defensores a la vez; uno que suma Enlace los obliga a mirar dos lados." },
    { n: "Arte y Cueva", p: [86, 25], q: "def", d: "La espalda del sitio A y la ruta natural de retake. Al plantar, uno del equipo debe tener esta zona vigilada." },
    { n: "Torre B", p: [15.5, 21.5], q: "def", d: "Altura que domina el sitio B. Es el primer humo de cualquier entrada a B." }
  ],
  ritmo: { atk: "Gana Fuente primero y espera la reacción. Los muros no vuelven a subir: bájalos cuando ya hayas decidido el sitio, para aislar a quien defiende.", def: "No gastes el muro con el primer ruido. Guárdalo para cortar la ejecución real y deja siempre una ruta abierta para tu propia rotación." },
  humos: [
    { n: "Entrar a A", l: "atk", d: "Aísla Jardín y el sitio de sus tres apoyos.", p: [[80, 31, "Puerta de Arte"], [92, 33, "Salida de Cueva"], [71, 34.5, "Enlace A"]] },
    { n: "Entrar a B", l: "atk", d: "Tapa la altura y el camino de rotación.", p: [[15.5, 22.5, "Torre"], [24, 26, "Paso desde Gimnasio"], [27, 41, "Enlace B"]] },
    { n: "Frenar Mid y accesos", l: "def", d: "Úsalos de uno en uno, al escuchar la presión.", p: [[49, 47, "Fuente hacia Inferior"], [80, 53, "Salida de A Principal"], [12.5, 44.5, "Salida de B Principal"]] }
  ],
  jugadas: [
    { n: "División de A por Enlace", l: "atk", d: "Dos por Principal y tres por Mid llegan a la vez.", pasos: [
      { t: "Tomar Fuente", x: "Fade revela Fuente y Neon ocupa el espacio. Chamber cuida la espalda hacia B.", m: { Neon: [[50, 70], [51, 56]], Fade: [[53, 68], [52, 62]], Omen: [[54, 80], [53, 68]], Sage: [[70, 74]], Chamber: [[37, 61]] }, u: [["Fade", "E", 53, 66, 50, 52]] },
      { t: "Cerrar apoyos", x: "Omen tapa Arte y Cueva. Neon avanza por Curva hasta Enlace mientras Sage aparece en Principal.", m: { Neon: [[60, 51], [65, 45]], Fade: [[60, 51]], Sage: [[70, 57], [79, 57]] }, h: [[80, 31], [92, 33]] },
      { t: "Entrar juntos", x: "Al contar tres, Neon sale de Enlace y Sage de Principal. Chamber sube a cubrir Enlace.", m: { Neon: [[66, 36], [74, 36], [79, 41]], Sage: [[80, 53], [82, 45]], Fade: [[65, 38], [72, 35]], Omen: [[62, 50]], Chamber: [[50, 56]] }, h: [[80, 31], [92, 33]] },
      { t: "Plantar y sostener", x: "Sage planta. Neon y Fade cruzan miras desde Jardín; Omen vigila Enlace.", m: { Sage: [[92, 43]], Neon: [[80, 48]], Fade: [[76, 38]], Omen: [[66, 38]] }, h: [[80, 31]] } ] },
    { n: "Golpe rápido a B", l: "atk", d: "Velocidad con dos humos y un solo punto de entrada.", pasos: [
      { t: "Agruparse", x: "Cuatro en Vestíbulo B. Chamber hace ruido en Fuente para retener rotaciones.", m: { Neon: [[33, 78], [29, 62]], Fade: [[36, 82], [27, 65]], Omen: [[36, 84], [26, 68]], Sage: [[36, 82], [31, 68]], Chamber: [[53, 68], [50, 57]] } },
      { t: "Humos e información", x: "Torre y paso de Gimnasio tapados. El revelado de Fade marca a quien esté cerca.", m: { Neon: [[22, 49]], Fade: [[25, 53]] }, h: [[15.5, 22.5], [24, 26]], u: [["Fade", "E", 23, 50, 13, 34]] },
      { t: "Entrada", x: "Neon cruza deslizando y Fade la sigue a un paso para el intercambio.", m: { Neon: [[13, 46], [12, 36]], Fade: [[13, 47], [10, 40]], Sage: [[20, 49]], Omen: [[24, 51]] }, h: [[15.5, 22.5], [24, 26]] },
      { t: "Post-plant", x: "Planta visible desde Principal. Sage usa el muro para frenar Enlace.", m: { Sage: [[13, 46], [13, 33]], Neon: [[20, 40]], Omen: [[13, 45]], Fade: [[18, 49]] }, h: [[24, 26]], u: [["Sage", "C", 14, 35, 26, 40]] } ] },
    { n: "Defensa 2-1-2 con retake", l: "def", d: "Retrasa, conserva vidas y vuelve en grupo.", pasos: [
      { t: "Posiciones", x: "Dos en B, uno en Ventana y dos en A. Nadie asoma sin apoyo.", m: { Chamber: [[79, 38]], Neon: [[72, 28]], Omen: [[48, 31.5]], Fade: [[33, 33]], Sage: [[15, 33]] } },
      { t: "Retrasar B", x: "Sage frena la salida de Principal y Fade confirma cuántos son.", m: { Sage: [[17, 29]], Fade: [[28, 32]] }, h: [[12.5, 44.5]], u: [["Sage", "Q", 16, 32, 13, 42]] },
      { t: "Ceder y juntar", x: "Sage se repliega viva. Omen y Neon llegan por Gimnasio.", m: { Sage: [[24, 26], [28, 18]], Fade: [[27, 30]], Omen: [[42, 17], [31, 17]], Neon: [[58, 22], [34, 15]] } },
      { t: "Retake coordinado", x: "Entran a la vez desde Gimnasio y Enlace. Uno desactiva, los demás cubren.", m: { Neon: [[24, 26], [18, 30]], Omen: [[25, 22]], Sage: [[24, 29]], Fade: [[26, 39], [18, 40]], Chamber: [[60, 24]] }, h: [[12.5, 44.5]], u: [["Omen", "Q", 28, 18, 14, 34]] } ] }
  ],
  compos: [{ f: "pro", a: ["Neon", "Fade", "Chamber", "Sage", "Harbor"], alt: "Omen por Harbor", d: "Neon y Fade para tomar espacio con información; dos centinelas para sacar provecho de los muros." }],
  lineups: [
    { a: "Sova", k: "E", l: "atk", n: "Revelar Fuente", de: [54, 72], a2: [50.5, 52], d: "Información para tomar Mid sin asomarse. Lánzala y avanza cuando marque, no antes.", v: "ej8mSinpIs4" },
    { a: "Viper", k: "C", l: "atk", n: "Post-plant en B", de: [18.5, 49], a2: [13, 31], d: "Niega la desactivación desde Principal. Espera el segundo toque a la Spike.", v: "DoFq0TyLJrU" },
    { a: "KAY/O", k: "E", l: "atk", n: "Suprimir sitio A", de: [70, 58], a2: [82, 40], d: "Dice quién está en A y le quita habilidades justo antes de entrar.", v: "6mbgwMBnO_s" }
  ],
  videos: [["sBzFzQG73Wk", "Humos de Brimstone en Summit", "TylerJedi"], ["AGfJ4J8V9sw", "5 humos one-way en Summit", "Frame"], ["Gx-qpQqRvcg", "Cómo juegan Summit los profesionales", "Valiant Chillin"], ["UJMtflkBwys", "Colocaciones de Chamber en Summit", "MrChamber"], ["ej8mSinpIs4", "Lineups de Sova en Summit", "Tseeky"], ["DoFq0TyLJrU", "Lineups de Viper en Summit", "Tseeky"], ["6mbgwMBnO_s", "Lineups de KAY/O en Summit", "PeakElo"]]
},
Bind: {
  idea: "No hay Mid. Dos sitios unidos por teletransportadores de un solo sentido: el engaño y la velocidad de rotación valen más que el control central.",
  zonas: [
    { n: "Ventana B", p: [31.5, 42], q: "ambos", d: "Cuarto cerrado que cae directo sobre B. Tomarla a medias es peor que no tomarla: entra con utilidad y con dos jugadores." },
    { n: "Baño A", p: [82, 43], q: "ambos", d: "Pasillo estrecho hacia A. Quien lo controla decide si A se ataca desde uno o dos ángulos." },
    { n: "Corto A", p: [62, 48], q: "ambos", d: "La otra mitad de cualquier entrada a A. Desde aquí también se amenaza el teletransportador hacia B Corto." },
    { n: "Teletransportadores", p: [50, 43], q: "ambos", d: "Hacen un ruido que oye todo el mapa. Úsalos para rotar rápido o para fingir: el sonido por sí solo ya mueve defensores." },
    { n: "Lámparas", p: [61, 34], q: "def", d: "Esquina que castiga a quien planta en A sin limpiar. Siempre lleva humo, fuego o una mira dedicada." }
  ],
  ritmo: { atk: "Presiona los dos lados, mira quién reacciona y termina donde haya menos gente. Un teletransporte falso vale tanto como uno real.", def: "Pelea temprano Ventana o Baño con utilidad, y repliégate. Rotar es largo: confía en quien está solo y pide que retrase, no que gane." },
  humos: [
    { n: "Entrar a A", l: "atk", d: "Los dos humos estándar.", p: [[74, 24.5, "Torre"], [61, 29, "Lámparas y paso defensor"]] },
    { n: "Entrar a B", l: "atk", d: "Aísla el sitio de la rotación.", p: [[18.5, 29, "Esquina"], [29, 20.5, "Corredor defensor"]] },
    { n: "Frenar entradas", l: "def", d: "Al oír pasos, no al iniciar la ronda.", p: [[62, 49, "A Corto"], [81.5, 46, "A Baño"], [24.5, 41.5, "Salida de B Largo"], [31.5, 42, "Ventana"]] }
  ],
  jugadas: [
    { n: "División de B", l: "atk", d: "Largo y Ventana caen al mismo tiempo.", pasos: [
      { t: "Tomar control", x: "Raze y Fade se preparan en B Corto; Viper y Brimstone van a Largo. Yoru amenaza A.", m: { Raze: [[52, 78], [40, 60], [40, 52]], Fade: [[50, 78], [41, 60]], Viper: [[50, 80], [26, 63], [19, 55]], Brimstone: [[50, 80], [27, 62]], Yoru: [[70, 72], [76, 60]] } },
      { t: "Limpiar Ventana", x: "El Bumbot entra primero y Raze detrás. Fade revela a quien se quede.", m: { Raze: [[37, 44], [32, 45]], Fade: [[39, 46]] }, u: [["Raze", "C", 38, 46, 31, 40]] },
      { t: "Humos y salida", x: "Esquina y Corredor tapados. Raze salta mientras Viper sale de Jardín.", m: { Raze: [[31, 34], [30, 29]], Viper: [[19, 46], [24, 41]], Fade: [[32, 42]], Brimstone: [[19, 52]] }, h: [[18.5, 29], [29, 20.5]] },
      { t: "Post-plant", x: "Viper planta y retrocede a Largo para usar su lineup. Yoru vuelve por el portal.", m: { Viper: [[27, 32], [20, 50]], Raze: [[31, 40]], Fade: [[25, 42]], Yoru: [[62, 45]] }, h: [[29, 20.5]], u: [["Viper", "C", 20, 50, 28, 29]] } ] },
    { n: "A con doble presión", l: "atk", d: "Corto y Baño a la vez, con Lámparas tapada.", pasos: [
      { t: "Ocupar carriles", x: "Dos por Corto, dos por Baño. Fade queda cuidando el empuje por B.", m: { Raze: [[66, 78], [76, 62], [85, 52]], Yoru: [[66, 78], [76, 60], [84, 56]], Viper: [[52, 75], [52, 60], [61, 53]], Brimstone: [[56, 74], [54, 59]], Fade: [[45, 66]] } },
      { t: "Cortar la visión", x: "Humos en Torre y Lámparas. Viper levanta su cortina para dividir el sitio.", m: { Raze: [[82, 44]], Viper: [[62, 47]] }, h: [[74, 24.5], [61, 29]] },
      { t: "Entrar", x: "Yoru ciega por encima de Baño y Raze entra. Corto sale medio segundo después.", m: { Raze: [[78, 42], [78, 35]], Yoru: [[80, 42]], Viper: [[63, 40], [67, 38]], Brimstone: [[62, 45]] }, h: [[74, 24.5], [61, 29]], u: [["Yoru", "Q", 82, 44, 74, 36]] },
      { t: "Cerrar", x: "Brimstone planta detrás de la caja y guarda el fuego. Las miras cruzan desde Baño y Corto.", m: { Brimstone: [[68, 36], [72, 34]], Raze: [[81, 42]], Viper: [[63, 45]], Yoru: [[79, 38]] }, h: [[74, 24.5]] } ] },
    { n: "Retrasar B y retomar", l: "def", d: "Una persona gana tiempo, cuatro ganan la ronda.", pasos: [
      { t: "Lectura", x: "Viper cubre B Largo con la cortina. Raze escucha Ventana.", m: { Viper: [[28, 25]], Raze: [[35, 28]], Brimstone: [[53, 14]], Fade: [[73, 22]], Yoru: [[65, 36]] }, h: [[24.5, 41.5]] },
      { t: "Ceder el sitio", x: "Fuego en Ventana, granada a Jardín y ambos hacia Corredor. Vivos.", m: { Viper: [[22, 21]], Raze: [[34, 20]], Brimstone: [[40, 20]], Fade: [[58, 20]] }, u: [["Viper", "C", 26, 24, 31, 38]] },
      { t: "Retomar juntos", x: "Fade revela, Brimstone tapa Largo y todos entran en la misma cuenta.", m: { Raze: [[35, 27], [32, 32]], Viper: [[19, 29], [23, 34]], Fade: [[34, 24]], Brimstone: [[24, 24]], Yoru: [[45, 20]] }, h: [[24.5, 41.5], [31.5, 42]], u: [["Fade", "E", 36, 21, 28, 34]] } ] }
  ],
  compos: [{ f: "pro", a: ["Viper", "Brimstone", "Fade", "Yoru", "Raze"], d: "Doble controlador y sin centinela: mucha negación tras plantar y dos duelistas que juegan con los portales." }, { f: "ranked", a: ["Brimstone", "Raze", "Skye", "Sage", "Fade"], alt: "Cypher por Sage", d: "Más fácil de coordinar: humos simples, flashes que curan errores y un muro para cerrar pasillos." }],
  lineups: [
    { a: "Viper", k: "C", l: "atk", n: "Post-plant B desde Largo", de: [19, 53], a2: [28, 29], d: "Planta abierto a Largo, retrocede y lanza cuando suene la desactivación.", v: "6fjjiXfauv8" },
    { a: "Viper", k: "C", l: "atk", n: "Post-plant A desde Vestíbulo", de: [77, 61], a2: [73, 34], d: "Cubre la planta por defecto sin entrar al sitio.", v: "8DL33XxeKcI" },
    { a: "Cypher", k: "C", l: "def", n: "Cables en Baño", de: [79, 39], a2: [82, 44], d: "Detecta la entrada lateral a A y te deja mirar Corto.", v: "jqcxT_i8ApA" }
  ],
  videos: [["5esKpeJGpEk", "Los mejores humos de Brimstone (Bind, Haven y más, en español)", "DEAN"], ["6fjjiXfauv8", "Viper: post-plant en Bind", "MrJoey"], ["8DL33XxeKcI", "Viper: lineups en A y B", "SpinningBlake"], ["jqcxT_i8ApA", "Colocaciones de Cypher en Bind", "ItsFlameBTW"]]
},
Haven: {
  idea: "Tres sitios para cinco defensores: siempre hay uno débil. El ataque lo busca con control de Largo y Garaje; la defensa vive de información y rotaciones cortas por B.",
  corrige: { "C/Largo": [63, 84], "C/Vestíbulo": [71, 80], "A/Jardín": [73, 37] },
  zonas: [
    { n: "A Largo", p: [59, 21], q: "ambos", d: "Duelo largo hacia A. Con humo en Torre se vuelve la entrada más limpia del mapa." },
    { n: "Alcantarilla", p: [50, 38], q: "ambos", d: "Pasillo corto a A. Sola es una trampa; junto a Largo obliga a la defensa a partirse." },
    { n: "Garaje", p: [49, 63], q: "ambos", d: "La llave del mapa. Quien la tiene amenaza B y C a la vez y corta la rotación entre ambos." },
    { n: "Sitio B", p: [39.5, 50], q: "def", d: "Es el sitio y también el pasillo de rotación. Si cae, A y C quedan incomunicados." },
    { n: "C Largo", p: [63, 84], q: "ambos", d: "Línea recta hacia C. Una ventaja para rifles y Operator: tapa o ciega antes de cruzar." }
  ],
  ritmo: { atk: "Toma A Largo o Garaje sin comprometerte y espera a que alguien rote. El sitio que queda con una persona es el bueno.", def: "Juega 2-1-2 o 1-2-2 con información barata en los extremos. Pide ayuda temprano: con tres sitios, rotar tarde es rotar para nada." },
  humos: [
    { n: "Entrar a A", l: "atk", d: "Corta altura y rotación.", p: [[31.5, 14, "Torre"], [30, 25.5, "Enlace A"]] },
    { n: "Entrar a C", l: "atk", d: "El ataque más pedido en ranked.", p: [[31, 71, "Enlace C / paso defensor"], [47, 71, "Puerta de Garaje"]] },
    { n: "Entrar a B", l: "atk", d: "Convierte B en una isla.", p: [[29.5, 50, "Fondo"], [39.5, 41, "Paso a Enlace A"], [36, 59, "Paso a Enlace C"]] },
    { n: "Frenar accesos", l: "def", d: "Uno por amenaza.", p: [[50, 14, "A Largo"], [48, 29, "Alcantarilla"], [55.5, 64, "Puerta de Garaje"], [55, 84, "C Largo"]] }
  ],
  jugadas: [
    { n: "División de C por Garaje", l: "atk", d: "Largo aprieta, Garaje remata.", pasos: [
      { t: "Ganar Garaje", x: "Sova revela y Neon entra por Puertas. Omen y Phoenix toman C Largo.", m: { Neon: [[75, 58], [64, 63], [57, 64]], Sova: [[76, 57], [64, 63]], Omen: [[79, 70], [71, 78]], Phoenix: [[78, 72], [68, 83]], Chamber: [[62, 39]] }, u: [["Sova", "E", 62, 64, 49, 63]] },
      { t: "Aislar C", x: "Humo en el paso defensor. Phoenix avanza hasta Cubículo.", m: { Neon: [[48, 65]], Sova: [[54, 64]], Phoenix: [[58, 84]] }, h: [[31, 71]] },
      { t: "Doble entrada", x: "El destello de Phoenix da la señal: Largo y Garaje salen juntos.", m: { Neon: [[47, 73], [43, 78]], Phoenix: [[50, 85], [43, 86]], Sova: [[47, 70]], Omen: [[57, 84]] }, h: [[31, 71]], u: [["Phoenix", "E", 55, 84, 41, 82]] },
      { t: "Post-plant", x: "Omen planta mirando a Largo. Sova sostiene Garaje; Chamber corta por Mid.", m: { Omen: [[40, 85]], Neon: [[47, 78]], Phoenix: [[54, 85]], Sova: [[47, 68]], Chamber: [[59, 50]] }, h: [[31, 71]] } ] },
    { n: "A por Largo y Alcantarilla", l: "atk", d: "Dos ángulos, una sola cuenta.", pasos: [
      { t: "Preparar", x: "Tres en Largo y uno en Alcantarilla. Chamber vigila Garaje.", m: { Neon: [[73, 45], [62, 38], [61, 26]], Phoenix: [[73, 45], [63, 36], [63, 29]], Omen: [[73, 44], [62, 34]], Sova: [[73, 44], [62, 39], [51, 38]], Chamber: [[63, 62]] } },
      { t: "Humos", x: "Torre y Enlace desaparecen. La flecha de Sova marca el sitio.", m: { Neon: [[56, 15]], Sova: [[48, 32]] }, h: [[31.5, 14], [30, 25.5]], u: [["Sova", "E", 50, 37, 41, 18]] },
      { t: "Entrar", x: "Neon abre hacia la derecha y Phoenix hacia la izquierda. Sova sale de Alcantarilla.", m: { Neon: [[47, 14], [43, 20]], Phoenix: [[49, 14], [42, 12]], Sova: [[47, 22]], Omen: [[56, 15]] }, h: [[31.5, 14], [30, 25.5]] },
      { t: "Sostener", x: "Omen planta. Dos miran Enlace y uno cuida Largo.", m: { Omen: [[40, 15]], Phoenix: [[47, 14]], Neon: [[45, 24]], Sova: [[48, 31]] }, h: [[30, 25.5]] } ] },
    { n: "Pelea de Garaje en defensa", l: "def", d: "Gana información pronto y vuelve al sitio.", pasos: [
      { t: "Inicio", x: "Omen y Sova van a Garaje. Los extremos esperan sin asomarse.", m: { Omen: [[35, 64], [44, 64]], Sova: [[34, 62], [42, 62]], Neon: [[39.5, 47]], Chamber: [[40, 80]], Phoenix: [[34, 15]] } },
      { t: "Contacto con ayuda", x: "Paranoia cruza la puerta y Neon acompaña. Un solo intento.", m: { Neon: [[36, 58], [47, 63]], Omen: [[46, 66]] }, u: [["Omen", "Q", 46, 65, 60, 63]] },
      { t: "Retirada", x: "Con baja o sin ella, humo en la puerta y de vuelta. La información ya está pagada.", m: { Neon: [[36, 59], [39, 53]], Omen: [[36, 64]], Sova: [[35, 60]] }, h: [[55.5, 64]] } ] }
  ],
  compos: [{ f: "pro", a: ["Omen", "Sova", "Neon", "Chamber", "Yoru"], alt: "Phoenix por Yoru", d: "Reconocimiento de Sova más velocidad de Neon para castigar el sitio débil." }, { f: "ranked", a: ["Omen", "Jett", "Sova", "Killjoy", "Breach"], d: "Un rol claro para cada persona; Killjoy cuida sola un extremo y Breach abre los pasillos." }],
  lineups: [
    { a: "Sova", k: "E", l: "atk", n: "Revelar sitio A", de: [62, 33], a2: [38, 15], d: "Úsala con los humos ya puestos para entrar sobre las marcas.", v: "WhRQ3e-gBMk" },
    { a: "Sova", k: "E", l: "def", n: "Revelar Garaje", de: [35, 64], a2: [55, 63], d: "Información temprana de Mid sin exponerse.", v: "ijzvs3aWTvM" },
    { a: "Killjoy", k: "C", l: "def", n: "Defender C a distancia", de: [32, 68], a2: [40, 84], d: "Activa las nanoplagas al oír la planta y dispara desde el paso defensor.", v: "P3XOGete9PA" }
  ],
  videos: [["WhRQ3e-gBMk", "Flechas de Sova en Haven (2026)", "ItsDANYGEN"], ["AksBk2MLF3o", "27 lineups de Sova en Haven", "Valomate"], ["ijzvs3aWTvM", "Flechas fáciles de Sova en Haven", "STG Plays"], ["xs8hLwfkyus", "Colocaciones de Cypher en Haven", "ItsFlameBTW"], ["P3XOGete9PA", "Killjoy en Haven", "CoachCow"], ["-DdwRUhDeec", "10 consejos para dominar Haven", "SC Valorant Guides"]]
},
Lotus: {
  idea: "Tres sitios con puertas giratorias ruidosas. B está pegado a los otros dos: el que manda en los enlaces decide las rotaciones.",
  zonas: [
    { n: "Raíces y Escombros", p: [75, 59], q: "ambos", d: "El primer espacio que se disputa en A. Tomarlo ya obliga a rotar aunque no entres." },
    { n: "Árbol A", p: [85.5, 47.5], q: "ambos", d: "Ruta lateral hacia A. Con Principal, crea el ángulo doble que abre el sitio." },
    { n: "Puertas giratorias", p: [83, 51], q: "ambos", d: "Suenan en todo el mapa. Si abres una, asume que lo saben; si la oyes, no des por hecho que atacan por ahí." },
    { n: "Enlace A", p: [60.5, 48.5], q: "def", d: "Une A con B. Tiene una pared que se rompe: ciérrala con la mira o con utilidad." },
    { n: "Montículo C", p: [28.5, 62], q: "ambos", d: "La antesala de C. Quien ataca y se queda sin esto llega a C por un embudo." }
  ],
  ritmo: { atk: "Toma Raíces y Montículo sin prisa, junta información y remata B o el extremo más vacío.", def: "B es el sitio más pequeño: se defiende desde los enlaces, no desde dentro. Usa dos controladores si el equipo los domina." },
  humos: [
    { n: "Entrar a A", l: "atk", d: "Tapa altura y escaleras.", p: [[80, 28, "Superior"], [74.5, 35, "Escaleras"], [89, 23, "Caída"]] },
    { n: "Entrar a B", l: "atk", d: "Tres humos para un sitio diminuto.", p: [[55, 38, "Arriba"], [39, 37, "Enlace C"], [58, 47, "Enlace A"]] },
    { n: "Entrar a C", l: "atk", d: "Deja solo a quien está en el sitio.", p: [[15, 34.5, "Corredor"], [27, 43, "Cascada"]] },
    { n: "Frenar accesos", l: "def", d: "Elige según el sonido de las puertas.", p: [[85, 46, "Árbol"], [73, 51, "A Principal"], [46, 53, "Entrada a B"], [21, 55, "C Principal"]] }
  ],
  jugadas: [
    { n: "C con dos humos", l: "atk", d: "La entrada más directa del mapa.", pasos: [
      { t: "Montículo", x: "Cuatro toman Montículo. Chamber queda en Pilares para frenar el flanco.", m: { Raze: [[38, 78], [29, 66], [27, 58]], Fade: [[38, 80], [29, 66]], Omen: [[40, 80], [31, 70]], Viper: [[40, 80], [27, 70]], Chamber: [[50, 68]] } },
      { t: "Preparar", x: "Corredor y Cascada tapados. Fade revela Principal y Curva.", m: { Raze: [[23, 54]], Fade: [[25, 57]] }, h: [[15, 34.5], [27, 43]], u: [["Fade", "E", 25, 56, 11, 48]] },
      { t: "Entrar", x: "Raze salta al sitio y Fade ocupa Curva.", m: { Raze: [[16, 55], [13, 46]], Fade: [[15, 56], [8, 53]], Viper: [[22, 54]], Omen: [[25, 58]] }, h: [[15, 34.5], [27, 43]] },
      { t: "Post-plant", x: "Viper planta y sale. Todos juegan desde Principal, lejos de la Spike.", m: { Viper: [[12, 47], [18, 56]], Raze: [[9, 56]], Fade: [[23, 54]], Omen: [[27, 60]] }, h: [[15, 34.5]], u: [["Viper", "C", 18, 56, 12, 45]] } ] },
    { n: "Presión en A, final en B", l: "atk", d: "Que la defensa rote de más.", pasos: [
      { t: "Mostrar A", x: "Raze y Fade hacen ruido en Raíces y abren la puerta.", m: { Raze: [[66, 72], [70, 60], [80, 57]], Fade: [[66, 72], [69, 62]], Omen: [[50, 72]], Viper: [[52, 74]], Chamber: [[34, 78], [29, 64]] } },
      { t: "Volver en silencio", x: "Fade regresa caminando. Raze se queda sola gastando granadas.", m: { Fade: [[66, 73], [52, 70]], Omen: [[46, 60]], Viper: [[50, 64]] }, u: [["Raze", "E", 80, 57, 85, 45]] },
      { t: "Cerrar B", x: "Los tres humos caen a la vez y entran cuatro contando a Chamber por C.", m: { Omen: [[45, 57]], Fade: [[46, 54], [47, 45]], Viper: [[45, 56], [43, 46]], Chamber: [[32, 57], [41, 57]] }, h: [[55, 38], [39, 37], [58, 47]] },
      { t: "Plantar", x: "Planta rápida y salida hacia Principal. Raze flanquea desde A.", m: { Omen: [[46, 42]], Fade: [[45, 56]], Viper: [[49, 58]], Raze: [[72, 52], [66, 48]] }, h: [[55, 38], [39, 37]] } ] },
    { n: "Defensa por enlaces", l: "def", d: "B se cuida desde fuera.", pasos: [
      { t: "Posiciones", x: "Raze y Chamber en A, Omen en Arriba, Fade y Viper hacia C.", m: { Raze: [[83, 38]], Chamber: [[75, 33]], Omen: [[56, 36]], Fade: [[34, 40]], Viper: [[15, 38]] }, h: [[21, 55]] },
      { t: "Llegan a B", x: "Omen tapa la entrada y nadie corre dentro. Fade revela desde Enlace C.", m: { Fade: [[37, 38]], Chamber: [[66, 47]] }, h: [[46, 53]], u: [["Fade", "E", 37, 38, 46, 44]] },
      { t: "Cerrar la pinza", x: "Enlace A, Arriba y Enlace C atacan juntos.", m: { Chamber: [[58, 47], [52, 47]], Omen: [[53, 39]], Fade: [[42, 40]], Raze: [[68, 47]], Viper: [[30, 42]] }, h: [[46, 53]] } ] }
  ],
  compos: [{ f: "pro", a: ["Omen", "Viper", "Fade", "Raze", "Chamber"], alt: "Neon por Raze, Vyse por Chamber", d: "Dos controladores para tapar más de un sitio; Raze limpia los rincones cerrados." }, { f: "ranked", a: ["Omen", "Raze", "Fade", "Killjoy", "Gekko"], d: "Dos iniciadores compensan la falta de coordinación y Killjoy sostiene C o A en solitario." }],
  lineups: [
    { a: "Sova", k: "E", l: "atk", n: "Revelar C", de: [28, 62], a2: [12, 45], d: "Marca el sitio y Curva antes de salir de Montículo.", v: "E484CRFfr5Q" },
    { a: "Brimstone", k: "Q", l: "atk", n: "Post-plant en C", de: [27, 60], a2: [12, 46], d: "Fuego sobre la Spike desde Montículo, sin asomarse.", v: "3Wvc34Ikd_U" },
    { a: "Cypher", k: "C", l: "def", n: "Cables en A", de: [82, 40], a2: [84, 47], d: "Avisan la entrada por Árbol mientras miras Principal.", v: "oXi8SvpXrSw" }
  ],
  videos: [["ED-_Ctu_T_A", "Humos de Omen en Lotus", "Rajdeep Valorant"], ["JFo182H21hk", "Omen en Lotus paso a paso", "RevRexTV"], ["3Wvc34Ikd_U", "Lineups de Brimstone en Lotus (en español)", "EKIS VALORANT"], ["E484CRFfr5Q", "Flechas de Sova en Lotus (2026)", "ItsDANYGEN"], ["oXi8SvpXrSw", "Colocaciones de Cypher en Lotus (2026)", "ItsFlameBTW"], ["z230DRmYhTQ", "Colocaciones de Killjoy en Lotus", "Esports Driven"]]
},
Sunset: {
  idea: "Dos sitios y un Mid corto que conecta con todo. Premia al ataque que golpea desde dos lados: sin Mid, A y B son pasillos.",
  corrige: { "B/Boba": [21, 32], "Mid/Tejado": [59, 60], "B/Mercado": [30, 47], "B/Sitio": [12.5, 42], "B/Principal": [14, 65], "B/Vestíbulo": [36, 75], "Mid/Inferior": [40, 65], "Mid/Patio": [48, 50], "A/Vestíbulo": [70, 64], "A/Principal": [78, 60], "A/Enlace": [69, 37], "A/Sitio": [82, 37.5], "A/Esquina": [93, 49.5], "A/Callejón": [82, 24], "Defensores/Aparición": [50, 9], "Mid/Superior": [47.5, 35], "Atacantes/Aparición": [54, 93] },
  zonas: [
    { n: "Patio (Mid)", p: [48, 50], q: "ambos", d: "El corazón de Sunset. Tomarlo abre Mercado hacia B y Enlace hacia A." },
    { n: "Mercado", p: [30, 47], q: "ambos", d: "La segunda entrada a B y la rotación más corta de la defensa." },
    { n: "Boba", p: [21, 32], q: "def", d: "Paso defensor hacia B. Es humo obligatorio al ejecutar." },
    { n: "Esquina A", p: [93, 49.5], q: "ambos", d: "Rincón lateral de A Principal. Se limpia siempre antes de seguir, porque regala bajas por la espalda." },
    { n: "Callejón A", p: [82, 24], q: "def", d: "Por aquí llega el retake de A." }
  ],
  ritmo: { atk: "Haz de Mid tu punto de partida: con dos personas en Patio, cualquier final se convierte en división.", def: "Disputa Mid con información o utilidad que se recargue. Si lo pierdes, avisa y repliega a Mercado y Enlace." },
  humos: [
    { n: "Entrar a A", l: "atk", d: "Rompe los dos caminos defensivos.", p: [[70, 33, "Enlace"], [82, 28, "Callejón"]] },
    { n: "Entrar a B", l: "atk", d: "La ejecución básica.", p: [[21.5, 49, "Mercado"], [19.5, 32, "Boba"]] },
    { n: "Frenar accesos", l: "def", d: "Mid primero, si tienes apoyo.", p: [[47, 57, "Entrada a Patio"], [11, 57.5, "B Principal"], [78, 54, "A Principal"]] }
  ],
  jugadas: [
    { n: "División de B por Mercado", l: "atk", d: "La jugada que define el mapa.", pasos: [
      { t: "Tomar Mid", x: "Fade revela Patio, Neon entra. Chamber y Sage esperan en B Principal.", m: { Neon: [[50, 78], [41, 66], [47, 55]], Fade: [[49, 78], [41, 66]], Omen: [[48, 78], [39, 68]], Sage: [[44, 78], [32, 72], [17, 65]], Chamber: [[44, 78], [31, 70], [20, 65]] }, u: [["Fade", "E", 41, 65, 47, 50]] },
      { t: "Girar a Mercado", x: "Neon y Fade cruzan mientras Omen tapa Boba.", m: { Neon: [[43, 48], [35, 46]], Fade: [[45, 52], [40, 47]], Omen: [[44, 55]], Sage: [[11, 61]] }, h: [[19.5, 32]] },
      { t: "Entrar a B", x: "Mercado y Principal aparecen al mismo tiempo.", m: { Neon: [[26, 50], [20, 48]], Sage: [[10, 54], [9, 48]], Chamber: [[11, 57]], Fade: [[28, 48]] }, h: [[19.5, 32]] },
      { t: "Post-plant", x: "Sage planta y amuralla. Neon sostiene Mercado y Chamber mira desde Principal.", m: { Sage: [[17, 45]], Neon: [[27, 50]], Chamber: [[11, 61]], Omen: [[33, 47]] }, h: [[19.5, 32]], u: [["Sage", "C", 16, 45, 19, 36]] } ] },
    { n: "A con división por Enlace", l: "atk", d: "Principal y Enlace, un solo tiempo.", pasos: [
      { t: "Acomodarse", x: "Tres en A Vestíbulo; Neon y Omen en Mid.", m: { Neon: [[50, 78], [42, 66], [48, 54]], Omen: [[50, 78], [41, 65]], Fade: [[62, 82], [70, 68]], Sage: [[63, 82], [69, 66]], Chamber: [[64, 82], [71, 70]] } },
      { t: "Cerrar y avanzar", x: "Callejón tapado. Chamber limpia Esquina y Neon llega a Enlace.", m: { Neon: [[52, 42], [55, 32], [65, 31]], Chamber: [[78, 58], [83, 50]], Fade: [[77, 60]], Sage: [[74, 62]] }, h: [[82, 28]] },
      { t: "Pinza", x: "Fade revela y ambos lados entran.", m: { Neon: [[69, 38], [74, 40]], Fade: [[78, 52], [72, 46]], Chamber: [[92, 48]], Sage: [[78, 52]] }, h: [[82, 28]], u: [["Fade", "E", 78, 53, 81, 38]] },
      { t: "Sostener", x: "Sage planta. Neon cuida Enlace y Chamber cruza desde Esquina.", m: { Sage: [[80, 38]], Neon: [[70, 36]], Fade: [[78, 52]], Omen: [[52, 45]] }, h: [[82, 28]] } ] },
    { n: "Disputar Mid en defensa", l: "def", d: "Gana información sin regalar una vida.", pasos: [
      { t: "Preparar", x: "Fade y Neon arriba de Mid. Sage en B y Chamber en A.", m: { Neon: [[49, 36]], Fade: [[47, 33]], Omen: [[33, 46]], Sage: [[17, 45]], Chamber: [[72, 40]] } },
      { t: "Revelar y castigar", x: "Si el revelado marca, Neon pelea con apoyo. Si no marca, nadie avanza.", m: { Neon: [[48, 44]] }, u: [["Fade", "E", 47, 35, 47, 54]] },
      { t: "Retirarse", x: "Humo en la entrada, cada uno a su enlace.", m: { Neon: [[54, 32], [66, 31]], Fade: [[42, 46], [36, 46]], Omen: [[28, 48]] }, h: [[47, 57]] } ] }
  ],
  compos: [{ f: "pro", a: ["Omen", "Neon", "Fade", "Chamber", "Sage"], alt: "Cypher por Sage", d: "Velocidad e información para dividir desde Mid; el muro de Sage sella el post-plant." }, { f: "ranked", a: ["Clove", "Neon", "Gekko", "Cypher", "Phoenix"], d: "Mucha iniciativa individual: Clove sigue poniendo humos tras morir y Phoenix se ciega y cura solo." }],
  lineups: [
    { a: "Sova", k: "E", l: "atk", n: "Revelar B", de: [15, 66], a2: [13, 42], d: "Marca a quien defiende cerca antes de salir de Principal.", v: "rfEYg_5YvoQ" },
    { a: "Viper", k: "C", l: "atk", n: "Post-plant en B", de: [14, 65], a2: [15, 45], d: "Juega el tiempo desde Principal.", v: "X8erN-c1kyE" },
    { a: "Cypher", k: "E", l: "def", n: "Cámara para Mid", de: [47, 32], a2: [48, 49], d: "Ojos en Patio mientras sostienes otra zona.", v: "AqbapzWItwU" }
  ],
  videos: [["ZQUJeSc8Qag", "Guía de humos en Sunset", "LotharHS"], ["rfEYg_5YvoQ", "Lineups de Sova en Sunset (2026)", "Yolzy"], ["QOjR5pcfAd8", "32 lineups de Sova en Sunset", "Valomate"], ["X8erN-c1kyE", "Viper en Sunset: lineups y muros", "CoachCow"], ["AqbapzWItwU", "Colocaciones de Cypher en Sunset", "ItsFlameBTW"]]
},
Abyss: {
  idea: "Sin paredes exteriores: puedes caer al vacío. Mid une los dos sitios y la verticalidad decide muchos duelos.",
  zonas: [
    { n: "Mid Inferior", p: [54.5, 53.5], q: "ambos", d: "El control que abre todo: por Ducto se llega a Torre A y por Biblioteca a Enlace B." },
    { n: "Torre A", p: [49, 25.5], q: "def", d: "Altura sobre A. Tápala siempre o entra también desde Ducto." },
    { n: "Secreto", p: [19, 19.5], q: "def", d: "Paso con salto al borde del mapa. Sirve para rotar o flanquear, pero un empujón te cuesta la vida." },
    { n: "Guarida B", p: [67.5, 90.5], q: "ambos", d: "Rincón junto a B Principal. Límpialo antes de comprometerte." },
    { n: "Torre B", p: [29.5, 82], q: "def", d: "Mira directa a quien planta en B. Primer humo de la ejecución." }
  ],
  ritmo: { atk: "Pelea Mid con recon y dos humos. Con Mid tuyo, A se divide por Ducto y B por Codo.", def: "Juega cerca de los enlaces y usa empujones y aturdimientos en los bordes. Ceder un sitio y retomarlo es razonable aquí." },
  humos: [
    { n: "Entrar a A", l: "atk", d: "Quita la altura y la rotación.", p: [[48.5, 22, "Torre"], [33.5, 10, "Paso de Vigilancia"]] },
    { n: "Entrar a B", l: "atk", d: "Aísla el sitio.", p: [[32.5, 83, "Torre"], [38, 67.5, "Enlace B"]] },
    { n: "Frenar accesos", l: "def", d: "Mid suele ser el más valioso.", p: [[56, 53, "Mid Inferior"], [56.5, 10, "Salida de A Principal"], [53, 87, "Salida de B Principal"]] }
  ],
  jugadas: [
    { n: "División de A por Ducto", l: "atk", d: "Principal distrae, Ducto remata.", pasos: [
      { t: "Ganar Mid", x: "Sova revela y Waylay toma Mid. Dos esperan en A Vestíbulo.", m: { Waylay: [[82, 44], [66, 44], [58, 53]], Sova: [[82, 44], [66, 46]], Omen: [[80, 24]], Yoru: [[80, 24], [64, 22]], Harbor: [[82, 60], [82, 78]] }, u: [["Sova", "E", 66, 46, 55, 53]] },
      { t: "Subir", x: "Waylay y Sova van por Pasarela hacia Ducto. Humo en Vigilancia.", m: { Waylay: [[62, 40], [54, 45], [49, 38]], Sova: [[58, 45]], Yoru: [[63, 12]] }, h: [[33.5, 10]] },
      { t: "Golpear", x: "Waylay limpia Torre mientras Yoru ciega desde Principal.", m: { Waylay: [[49, 28]], Yoru: [[56, 11], [52, 14]], Omen: [[62, 14]], Sova: [[49, 36]] }, h: [[33.5, 10]], u: [["Yoru", "Q", 62, 12, 46, 13]] },
      { t: "Sostener", x: "Omen planta. Waylay mantiene Torre, la mejor posición para el retake rival.", m: { Omen: [[54, 14], [40, 14]], Yoru: [[55, 10]], Sova: [[50, 30]], Harbor: [[64, 24]] }, h: [[33.5, 10]] } ] },
    { n: "B con flanco por Codo", l: "atk", d: "Tres por Principal y dos por Mid.", pasos: [
      { t: "Ocupar", x: "Harbor, Omen y Yoru en B Principal. Waylay y Sova pasan por Codo.", m: { Harbor: [[83, 66], [82, 79], [66, 77]], Omen: [[83, 66], [80, 78]], Yoru: [[83, 66], [80, 80], [63, 82]], Waylay: [[82, 44], [66, 50], [59, 62]], Sova: [[82, 44], [66, 48]] } },
      { t: "Humos", x: "Torre y Enlace B cerrados. Yoru limpia Guarida.", m: { Yoru: [[62, 88]], Waylay: [[61, 74]], Harbor: [[62, 80]] }, h: [[32.5, 83], [38, 67.5]] },
      { t: "Entrar", x: "Flash y entrada de tres en línea abierta, sin pisar el borde.", m: { Waylay: [[52, 86], [43, 82]], Yoru: [[50, 88]], Harbor: [[55, 87]], Omen: [[61, 82]] }, h: [[32.5, 83], [38, 67.5]], u: [["Yoru", "Q", 60, 87, 43, 86]] },
      { t: "Post-plant", x: "Harbor protege la planta con su escudo. El resto juega desde Principal.", m: { Harbor: [[39, 90]], Waylay: [[44, 78]], Yoru: [[52, 87]], Omen: [[61, 86]], Sova: [[59, 64]] }, h: [[32.5, 83], [39, 90]] } ] },
    { n: "Retake de A", l: "def", d: "Torre y Enlace a la vez.", pasos: [
      { t: "Ceder", x: "La defensa de A sale viva hacia Enlace y Torre.", m: { Omen: [[31, 27]], Sova: [[29, 30]], Waylay: [[47, 27]], Yoru: [[30, 44]], Harbor: [[31, 66]] }, h: [[56.5, 10]] },
      { t: "Reunir", x: "Llegan los tres restantes. Sova prepara la flecha.", m: { Yoru: [[33, 32]], Harbor: [[32, 48], [32, 36]], Sova: [[27, 20]], Omen: [[27, 14]] }, u: [["Sova", "E", 27, 18, 43, 12]] },
      { t: "Entrar", x: "Vigilancia y Torre pelean juntos. Uno toca la Spike para forzar la reacción.", m: { Omen: [[34, 10], [38, 9]], Sova: [[34, 12]], Waylay: [[48, 21]], Yoru: [[38, 26], [46, 26]], Harbor: [[29, 14]] }, h: [[56.5, 10]] } ] }
  ],
  compos: [{ f: "pro", a: ["Sova", "Harbor", "Astra", "Yoru", "Waylay"], alt: "Omen por Astra", d: "Sin centinela: dos controladores y Sova para mandar en Mid." }, { f: "ranked", a: ["Omen", "Jett", "Fade", "Killjoy", "Clove"], d: "Killjoy da la estabilidad que los profesionales sustituyen con coordinación." }],
  lineups: [
    { a: "Sova", k: "E", l: "atk", n: "Revelar Mid", de: [67, 44], a2: [54, 53], d: "Primera información de la ronda para tomar el centro.", v: "s9fq4CR9fJA" },
    { a: "Sova", k: "E", l: "atk", n: "Revelar A", de: [64, 22], a2: [44, 12], d: "Desde Principal, antes de la división por Ducto.", v: "liTRXcUDWus" },
    { a: "Cypher", k: "C", l: "def", n: "Cables en B", de: [40, 84], a2: [52, 87], d: "Aviso de entrada por Principal. Colócalos cerca del borde para castigar.", v: "wXLOm9cUqGw" }
  ],
  videos: [["17LgJqpp9sk", "Humos, plantas y one-ways en Abyss", "LotharHS"], ["hRNYGo06rZY", "Guía completa de humos en Abyss", "LotharHS"], ["wXLOm9cUqGw", "Cypher en Abyss (en español, 2026)", "Letebra"], ["s9fq4CR9fJA", "Flechas de Sova en Abyss (2026)", "ItsDANYGEN"], ["liTRXcUDWus", "Lineups de Sova en Abyss (2026)", "Yolzy"], ["mLtLqWULAqQ", "Colocaciones de Cypher en Abyss", "ItsFlameBTW"], ["2p8YLCxkY74", "Killjoy en Abyss", "CoachCow"], ["nk8yrbKYhk0", "Guía del mapa Abyss", "SC Valorant Guides"]]
},
Corrode: {
  idea: "Tres carriles con un Mid estrecho y elevado. Los dos sitios se atacan por Principal más un conector, y la negación tras plantar pesa mucho.",
  corrige: { "A/Principal": [59, 19], "A/Vestíbulo": [70, 28], "A/Grúa": [30, 21], "Mid/Escaleras": [46.5, 49], "Mid/Superior": [38.5, 47], "B/Sitio": [40, 76], "B/Principal": [55, 72], "Atacantes/Aparición": [90, 50] },
  zonas: [
    { n: "Escaleras (Mid)", p: [46.5, 49], q: "ambos", d: "El centro del mapa. De aquí salen los dos conectores: tomarlo convierte cualquier ataque en división." },
    { n: "Ventana (Mid)", p: [32.5, 49], q: "def", d: "Mira defensiva que cuida Mid Superior. Tápala antes de cruzar a un conector." },
    { n: "Conector A", p: [45, 39], q: "ambos", d: "Segunda entrada a A, justo a la espalda de quien mira Principal." },
    { n: "Torre B", p: [30.5, 73.5], q: "def", d: "Altura que cubre la planta en B. Humo prioritario." },
    { n: "Esquina B", p: [32, 89], q: "def", d: "Ruta baja del retake. Si solo tapas Torre, llegarán por aquí." }
  ],
  ritmo: { atk: "Toma Principal con información y manda dos por Mid. Planta para tu lineup: en Corrode se gana mucho desde fuera del sitio.", def: "Un centinela puede sostener un sitio y liberar gente para Mid. Si pierdes Escaleras, cierra los conectores." },
  humos: [
    { n: "Entrar a A", l: "atk", d: "Corta rotación y conector.", p: [[33.5, 17, "Grúa"], [44, 32.5, "Conector A"], [42, 11, "Esquina"]] },
    { n: "Entrar a B", l: "atk", d: "Altura, conector y ruta baja.", p: [[32.5, 73, "Torre"], [40, 65, "Conector B"], [36, 90, "Esquina"]] },
    { n: "Frenar accesos", l: "def", d: "Tapa solo lo que estén presionando.", p: [[54, 19, "Salida de A Principal"], [48.5, 80.5, "Salida de B Principal"], [54, 49, "Mid Inferior"]] }
  ],
  jugadas: [
    { n: "División de B por Conector", l: "atk", d: "Principal y Conector a la vez.", pasos: [
      { t: "Tomar Mid", x: "Fade revela Escaleras y Waylay sube. Viper y Omen ocupan B Principal.", m: { Waylay: [[72, 48], [57, 49], [48, 49]], Fade: [[72, 48], [57, 49]], Viper: [[78, 62], [70, 66], [56, 70]], Omen: [[78, 62], [66, 70]], Vyse: [[70, 38], [70, 29]] }, u: [["Fade", "E", 58, 49, 45, 49]] },
      { t: "Cerrar B", x: "Humos en Torre y Esquina. Waylay entra a Conector B.", m: { Waylay: [[39, 49], [39, 57]], Fade: [[45, 49]], Viper: [[52, 78]] }, h: [[32.5, 73], [36, 90]] },
      { t: "Pinza", x: "Waylay aparece por arriba cuando Viper cruza la puerta.", m: { Waylay: [[40, 65], [42, 69]], Viper: [[48, 81], [45, 82]], Omen: [[52, 80]], Fade: [[39, 58]] }, h: [[32.5, 73], [36, 90]] },
      { t: "Post-plant", x: "Viper planta, sale a Principal y prepara la mordedura.", m: { Viper: [[40, 78], [54, 80]], Waylay: [[45, 72]], Omen: [[55, 72]], Fade: [[40, 62]], Vyse: [[57, 49]] }, h: [[32.5, 73]], u: [["Viper", "C", 54, 80, 40, 76]] } ] },
    { n: "Ejecución a A", l: "atk", d: "Cuatro por Principal, uno cortando Mid.", pasos: [
      { t: "Preparar", x: "Vyse vigila Mid con una trampa. El resto llega a A Principal.", m: { Waylay: [[75, 36], [70, 28], [59, 27]], Fade: [[76, 36], [70, 30], [63, 30]], Omen: [[78, 36], [71, 32]], Viper: [[78, 36], [70, 27]], Vyse: [[59, 49]] } },
      { t: "Información y humos", x: "Grúa y Conector tapados. Fade revela Patio.", m: { Waylay: [[58, 19]], Fade: [[59, 23]], Viper: [[60, 28]] }, h: [[33.5, 17], [44, 32.5]], u: [["Fade", "E", 59, 21, 45, 19]] },
      { t: "Entrar", x: "Waylay cruza y puede volver a su marca si la reciben.", m: { Waylay: [[50, 19], [46, 24]], Fade: [[52, 19], [47, 17]], Viper: [[56, 19]], Omen: [[59, 21]] }, h: [[33.5, 17], [44, 32.5]] },
      { t: "Sostener", x: "Viper planta y retrocede. Dos miras cruzadas entre Patio y Principal.", m: { Viper: [[40, 27], [57, 19]], Waylay: [[48, 26]], Fade: [[48, 12]], Omen: [[59, 17]] }, h: [[33.5, 17]], u: [["Viper", "C", 57, 19, 40, 20]] } ] },
    { n: "Sostener A con una persona", l: "def", d: "La centinela gana tiempo para Mid.", pasos: [
      { t: "Trampas", x: "Vyse cubre A. Waylay y Fade pelean Mid.", m: { Vyse: [[41, 28]], Waylay: [[39, 48]], Fade: [[33, 49]], Viper: [[40, 70]], Omen: [[31, 74]] }, h: [[48.5, 80.5]], u: [["Vyse", "Q", 42, 26, 50, 19]] },
      { t: "Avisan A", x: "La pared divide la entrada y Vyse se repliega disparando.", m: { Vyse: [[33, 17]], Fade: [[22, 38], [27, 26]], Waylay: [[41, 41], [44, 37]] }, u: [["Vyse", "E", 34, 17, 43, 20]] },
      { t: "Retomar", x: "Grúa y Conector entran juntos.", m: { Vyse: [[38, 20]], Fade: [[34, 17]], Waylay: [[44, 30]], Omen: [[20, 36], [28, 24]] }, h: [[54, 19]] } ] }
  ],
  compos: [{ f: "pro", a: ["Omen", "Viper", "Fade", "Waylay", "Vyse"], alt: "Yoru por Waylay", d: "Humos de Omen y veneno de Viper para ejecutar y negar la desactivación." }, { f: "ranked", a: ["Viper", "Waylay", "Gekko", "Deadlock", "Clove"], d: "Gekko puede plantar a distancia y Deadlock cierra los pasillos estrechos." }],
  lineups: [
    { a: "Viper", k: "C", l: "atk", n: "Post-plant en A desde Principal", de: [59, 19], a2: [40, 20], d: "Planta hacia Principal y juega fuera del sitio.", v: "X5aIA1usNFU" },
    { a: "Brimstone", k: "Q", l: "atk", n: "Fuego sobre A", de: [62, 28], a2: [40, 20], d: "Misma idea que Viper, útil si el rival desactiva pegado.", v: "X5aIA1usNFU" },
    { a: "Viper", k: "E", l: "atk", n: "Cortina para B", de: [56, 72], a2: [32, 74], d: "Tapa Torre y divide el sitio con una sola habilidad.", v: "224qA4ndlu8" }
  ],
  videos: [["NwvoiVDlzBw", "Guía de humos en Corrode", "LotharHS"], ["224qA4ndlu8", "Viper en Corrode: lineups y muros", "CoachCow"], ["X5aIA1usNFU", "Viper y Brimstone desde A Principal", "Lightios"]]
}
};
window.FUENTES = {
  pro: { n: "Escena profesional", s: "GameTree, parche 13.11", u: "https://gametree.me/blog/best-agents-for-each-valorant-map/" },
  ranked: { n: "Para ranked", s: "ValoHub, parche 13.11 (estimación editorial)", u: "https://valohub.co/meta/comps" },
  pool: "https://valorantmaps.gg/rotation"
};
