/* Más humos por mapa, con el mismo formato que MAPAS[mapa].humos: p = [x, y, qué tapa] en % del minimapa.
   Los mapas fuera de rotación solo tienen humos aquí */
window.MAS_HUMOS = {
Summit: [
  { n: "Tomar Mid", l: "atk", d: "Quita las miradas del centro antes de cruzar Fuente.", p: [[48, 34, "Ventana"], [64, 47, "Curva hacia Enlace A"]] },
  { n: "Cortar rotaciones", l: "def", d: "Para partir una ejecución que llega por dos lados.", p: [[64, 47, "Curva"], [34, 40, "Enlace B hacia Mid"], [68, 63, "A Principal, más atrás"]] }
],
Bind: [
  { n: "Tomar Corto y Ventana", l: "atk", d: "Gana la segunda entrada a B sin que te miren desde el sitio.", p: [[31.5, 36.5, "Ventana hacia el sitio"], [40, 43, "B Corto"]] },
  { n: "Cerrar más atrás", l: "def", d: "Frena antes de que lleguen a la entrada.", p: [[19, 50, "B Largo"], [41, 54, "Enlace hacia B Corto"], [53, 56, "Enlace hacia A Corto"]] }
],
Haven: [
  { n: "Tomar Mid y Garaje", l: "atk", d: "Cruza Patio sin que te vean desde B y desde la ventana.", p: [[47, 50, "Sitio B hacia Patio"], [44, 63, "Ventana de Garaje"]] },
  { n: "Cortar Mid", l: "def", d: "Niega el centro y obliga a atacar por un solo lado.", p: [[57, 50, "Patio"], [66, 48, "Ventana de Mid"], [58, 37, "Entrada a Alcantarilla"]] }
],
Lotus: [
  { n: "Cortar la rotación a C", l: "atk", d: "Un solo humo que retrasa la ayuda desde la aparición defensora.", p: [[31, 27, "Grava"]] },
  { n: "Frenar más atrás", l: "def", d: "Tapa las puertas y el control inicial.", p: [[83, 52, "Puerta de A"], [33, 56, "Puerta de C"], [71, 59, "Raíces"]] }
],
Sunset: [
  { n: "Tomar Mid", l: "atk", d: "Aísla Patio para entrar a Mercado o a Enlace.", p: [[36, 45, "Mercado hacia Mid"], [48, 38.5, "Mid Superior"], [58, 46, "Paso a Enlace A"]] },
  { n: "Cortar rutas", l: "def", d: "Separa a quienes entran por Mid de quienes van por Principal.", p: [[36, 45, "Entrada a Mercado"], [90, 47, "Esquina A"], [58, 58, "Tejado"]] }
],
Abyss: [
  { n: "Tomar Mid", l: "atk", d: "Con Mid controlado puedes ir a cualquiera de los dos sitios.", p: [[45, 36, "Ducto"], [40, 52, "Biblioteca"], [47, 45, "Pasarela"]] },
  { n: "Cortar rutas", l: "def", d: "Niega el paso antes de que se dividan.", p: [[62, 44, "Pasarela"], [56, 62, "Codo"], [62, 27, "A Principal, más atrás"]] }
],
Corrode: [
  { n: "Tomar Mid", l: "atk", d: "Gana los dos conectores a la vez.", p: [[32.5, 49, "Ventana"], [39, 47, "Mid Superior"]] },
  { n: "Cortar Mid", l: "def", d: "Evita que lleguen a los conectores.", p: [[46, 49, "Escaleras"], [51, 39, "Conector A"], [40, 58, "Conector B"]] }
],
Ascent: [
  { n: "Entrar a A", l: "atk", d: "Tapa la altura y las dos llegadas de la defensa.", p: [[25, 14, "Vigas"], [40, 28, "Árbol"], [30, 30, "Jardín"]] },
  { n: "Entrar a B", l: "atk", d: "Aísla el sitio de Mercado y de la aparición.", p: [[29, 61, "Mercado"], [17.5, 64, "Paso defensor"]] },
  { n: "Tomar Mid", l: "atk", d: "Abre Pasarela y Mercado.", p: [[45, 36, "Cubículo"], [36, 48, "Mercado hacia Mid"]] },
  { n: "Frenar accesos", l: "def", d: "Úsalos cuando escuches la presión.", p: [[46.5, 24.5, "Salida de A Principal"], [39, 74, "Salida de B Principal"], [58, 42, "Pasarela"], [52, 60, "Enlace"]] }
],
Split: [
  { n: "Entrar a A", l: "atk", d: "Sin Torre ni Pantallas, A queda aislada.", p: [[31, 33, "Torre"], [18, 21, "Pantallas"]] },
  { n: "Entrar a B", l: "atk", d: "Corta la altura y la llegada desde Callejón.", p: [[38, 73, "Torre"], [22, 79, "Callejón"]] },
  { n: "Tomar Mid", l: "atk", d: "Tapa los dos caminos hacia las torres.", p: [[43, 43, "Ducto"], [46, 62, "Correo"]] },
  { n: "Frenar accesos", l: "def", d: "Uno por amenaza.", p: [[45, 20, "Salida de A Principal"], [50, 32, "Rampas"], [47, 91, "Salida de Garaje"], [56, 54, "Mid"]] }
],
Icebox: [
  { n: "Entrar a A", l: "atk", d: "Quita Vigas y la llegada por Pantalla.", p: [[77, 74, "Vigas"], [70, 66, "Pantalla"]] },
  { n: "Entrar a B", l: "atk", d: "Tapa las tres llegadas de la defensa.", p: [[70, 16, "Muñeco de nieve"], [58, 34, "Naranja"], [71, 46, "Cocina"]] },
  { n: "Tomar Mid", l: "atk", d: "Permite cruzar hacia Naranja o Cocina.", p: [[67, 54, "Calentador"], [55, 48, "Tubo"]] },
  { n: "Frenar accesos", l: "def", d: "Frena el avance antes de que planten.", p: [[43, 26, "Verde"], [52, 14, "Amarillo"], [40, 81, "Cinta"], [50, 52, "Azul"]] }
],
Breeze: [
  { n: "Entrar a A", l: "atk", d: "Cruzar a Pirámides sin humo casi siempre cuesta una baja.", p: [[72, 32, "Puente"], [70, 49, "Puertas de Mid"]] },
  { n: "Entrar a B", l: "atk", d: "Corta Muro y Túnel.", p: [[22, 24, "Muro"], [26, 40, "Túnel"]] },
  { n: "Tomar Mid", l: "atk", d: "Quita la mira larga del centro.", p: [[46, 22, "Guarida"], [48, 40, "Mid Superior"]] },
  { n: "Frenar accesos", l: "def", d: "En pasos largos, tapa la salida y no el pasillo entero.", p: [[78, 64, "Salida de A Principal"], [15, 46, "Salida de B Principal"], [26, 50, "Esquina"], [48, 68, "Mid Inferior"]] }
],
Fracture: [
  { n: "Entrar a A", l: "atk", d: "Separa el sitio de Enlace y de Cuerda.", p: [[66, 48, "Enlace"], [64, 61, "Cuerda"]] },
  { n: "Entrar a B", l: "atk", d: "Tapa la altura y las salidas de la defensa.", p: [[13, 44, "Torre"], [22, 51, "Generador"], [29, 60, "Cantina"]] },
  { n: "Frenar accesos", l: "def", d: "El ataque llega por los dos lados: elige el que esté presionando.", p: [[78, 41, "Caída"], [83.5, 65, "Salida de A Principal"], [18, 38, "Arcadia"], [12, 62, "Salida de B Principal"]] }
],
Pearl: [
  { n: "Entrar a A", l: "atk", d: "Tapa las dos llegadas de la defensa.", p: [[74, 20, "Flores"], [84, 18, "Secreto"], [77, 36, "Enlace A"]] },
  { n: "Entrar a B", l: "atk", d: "Corta Torre, Corredor y Enlace.", p: [[27, 32, "Torre"], [12, 31, "Corredor"], [24, 50, "Enlace B"]] },
  { n: "Tomar Mid", l: "atk", d: "Llega a los enlaces sin cruzar la mira de Conector.", p: [[62, 44, "Conector"], [50, 50, "Puertas"]] },
  { n: "Frenar accesos", l: "def", d: "Mid y Principal son los que más duelen.", p: [[88, 44, "Salida de A Principal"], [12, 50, "Salida de B Principal"], [54, 66, "Mid Superior"], [74, 58.5, "Arte"]] }
]
};
