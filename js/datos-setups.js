/* Defensa por sitio, en % del minimapa. e = entradas [x1, y1, x2, y2 (de pared a pared), nombre, punto a 3 pasos, punto a 6 pasos]; p = planta; y = tu posición; c = lugar de la cámara y qué entrada mira (0 o 1); n = consejo.
   Los textos y habilidades de cada centinela están en setups.js */
window.SITIOS = {
Summit: {
 A: {"e":[[79.1,53,83.5,53,"A Principal",81,50,80.5,47],[70.8,32.5,70.8,35.5,"Enlace A",73.5,35.5,75.5,38.5]],"p":[91,43],"y":[82,37],"c":[82,37,0],"n":"Arte y Cueva te cubren la espalda: úsalas para retirarte si cae Enlace."},
 B: {"e":[[10,45,14.4,45,"B Principal",12.5,42,13.5,39],[26,36.3,26,42.3,"Enlace B",23.5,37,20,40]],"p":[14,30],"y":[18.5,28],"c":[17,27,0],"n":"Torre domina el sitio desde arriba. Si la pierdes, el retake se complica."}
},
Bind: {
 A: {"e":[[58.3,46,64.3,46,"A Corto",62,43.5,63.5,40],[77.6,40.3,81.2,40.3,"Baño",77.5,37.5,76,35]],"p":[72.5,33],"y":[77,29],"c":[74.5,31,0],"n":"Los dos accesos están separados: deja la utilidad en uno y vigila el otro con la mira."},
 B: {"e":[[23.1,39,25.8,39,"Jardín",24.5,36,27.5,33.5],[29.3,37.5,34,37.5,"Ventana",30,34.5,29.5,31.5]],"p":[29,29.5],"y":[25,32.5],"c":[25,31,0],"n":"Por Jardín llega quien viene de Largo y por Ventana quien viene de Corto. Escucha también el teletransporte."}
},
Haven: {
 A: {"e":[[49.5,12,49.5,15.3,"A Largo",46.5,14,43.5,13],[46.3,27.5,49.2,27.5,"Alcantarilla",47,24.5,44.5,22]],"p":[36,13],"y":[36,22],"c":[36,22,0],"n":"Largo y Alcantarilla suelen atacar a la vez. No te quedes en medio de los dos."},
 B: {"e":[[47.2,49.1,47.2,52.2,"Patio",44,50,41,50],[35.2,58,38,58,"Enlace C",38,55,38,52]],"p":[38,50],"y":[33,46],"c":[33,46,0],"n":"Es el sitio más corto de cruzar: aquí la utilidad sirve para avisar, no para aguantar sin ayuda."},
 C: {"e":[[53,82.2,53,86.1,"C Largo",50,84,47,86],[45.6,71,48.3,71,"Garaje",47,74,45.5,77]],"p":[37,86],"y":[36,75],"c":[36,75,0],"n":"Si el rival gana Garaje, puede llegar a C y también a B. Avisa apenas salte la trampa."}
},
Lotus: {
 A: {"e":[[79,38.1,79,42,"A Principal",82,39,85,39],[89.2,42.6,93,42.6,"Árbol",90,39.5,90,37]],"p":[90,33],"y":[83,27],"c":[83,27,0],"n":"Desde Árbol y A Principal se entra casi al mismo tiempo. La puerta giratoria hace ruido: úsala como aviso."},
 B: {"e":[[41.9,51.8,45.5,51.8,"B Principal",44.5,48.5,45,45.5],[56.3,48,56.3,50.6,"Enlace A",53.5,48,52,44.5]],"p":[45,42.5],"y":[48,40],"c":[48,40,0],"n":"Es un sitio pequeño: con dos habilidades bien puestas ya sabes por dónde entran."},
 C: {"e":[[20,51.9,20,56.4,"C Principal",17,54,15.5,49.5],[22,43.6,22,47.8,"Cascada",19,44.5,16,47]],"p":[11,47],"y":[13,38],"c":[12.5,38,0],"n":"La mayoría entra por C Principal. Cascada es la ruta que te sorprende por el lado."}
},
Sunset: {
 A: {"e":[[76.6,54.5,82.8,54.5,"A Principal",78.5,51.5,75.5,50],[75.5,37.5,75.5,43.7,"Enlace A",78.5,39,81,38]],"p":[81,38],"y":[84,27],"c":[84,27,1],"n":"Desde A Principal también se llega por Codo: mira ese lado si la trampa de la entrada no salta."},
 B: {"e":[[8.6,57.5,13.3,57.5,"B Principal",11,54.5,11,51.5],[24.2,49,24.2,53.1,"Mercado",21.5,49,20.5,46]],"p":[15,39.5],"y":[8,38],"c":[8,38,0],"n":"Quien controla Mid llega por Mercado. Pide a un compañero que te avise si pierde el centro."}
},
Abyss: {
 A: {"e":[[58,8.9,58,14.5,"A Principal",55,12,52,12],[30.5,8,30.5,12.8,"Vigilancia",33.5,10,36.5,10.5]],"p":[38.5,12],"y":[44,18.5],"c":[44,18.5,0],"n":"El mapa no tiene barandas: no retrocedas sin mirar dónde termina el suelo."},
 B: {"e":[[55,83.7,55,88.8,"B Principal",52,86.5,49,86.5],[41.9,73,46.8,73,"Enlace B",44,76,42,79]],"p":[37,89],"y":[40,82],"c":[40,82,0],"n":"El sitio es abierto. Juega cerca de Torre para tener una salida."}
},
Corrode: {
 A: {"e":[[53.5,17.2,53.5,21.4,"A Principal",50.5,20.5,48.5,23],[42.9,33.5,45.6,33.5,"Conector A",45,30.5,43,28]],"p":[38,18],"y":[39,28],"c":[39,28,0],"n":"Conector une A con Mid: si tu equipo pierde el centro, espera gente por ahí."},
 B: {"e":[[48.4,78.7,48.4,82.8,"B Principal",45,80,42.5,79],[38.7,66.5,41.4,66.5,"Conector B",41,69.5,40,72.5]],"p":[40,79],"y":[36,84],"c":[36,84,0],"n":"La entrada principal es angosta. Frénala ahí antes de que se repartan por el sitio."}
}
};
