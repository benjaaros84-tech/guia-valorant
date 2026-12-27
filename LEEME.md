# Guía Valorant

**Abrir:** doble clic en `Guia Valorant.exe`. Después de cambiar algo, vuelve a crearlo con `programa/crear.ps1` (queda en `salida`).

**Probar cambios sin crear el programa:** doble clic en `iniciar.bat` (necesita Node.js). Se abre en http://localhost:4180. Deja abierta la ventana negra mientras la uses.

Necesita internet: imágenes, minimapas y textos de habilidades vienen de valorant-api.com y los videos de YouTube.

## Dónde se cambia el contenido
- `js/datos-mapas.js`: zonas, humos, jugadas, compos, lineups y videos por mapa. Las coordenadas son % del minimapa.
- `js/datos-agentes.js`: cómo jugar cada agente y cada habilidad.
- `js/datos-kit.js`: orden de compra, armas, combos, counters, usos en el mapa y videos largos por agente.
- `js/datos-clips.js`: un clip por lineup: `[mapa, tecla, bando, nombre, video de YouTube, inicio, fin, vertical, año-mes]`. Inicio y fin en segundos; con 0 se ve el video completo.
- `js/datos-setups.js`: entradas, planta y posición de cada sitio. `js/setups.js`: qué hace cada centinela con ellas (`PLAN`). `js/datos-fotos.js`: clips de donde salen las fotos.
- `js/coach.js`: `FORMA` define cómo se dibuja cada habilidad en la pizarra (punto, humo, zona, muro, dirección o lanzamiento).
- `js/datos-guia.js`: rondas, simulador, diagnóstico y videos generales.
- `js/datos-oneways.js`: más one-ways, con el mismo formato y el canal al final.
- Los nombres de los planos llevan su zona (`llamada` en `js/nucleo.js`) y su color (`.z-A`, `.z-B`, `.z-C` y `.z-Mid` en `css/app.css`).
- `js/animar.js`: movimiento de la app (paso entre páginas, pestañas, cámara de los planos). Los fotogramas están al final de `css/app.css`.
- `js/buscar.js`: búsqueda por palabras; `IGUAL` traduce términos en inglés y `LUGAR` dice a qué zona (A, B, C o Mid) pertenece cada sitio.
- `js/humos.js`: pizarra de humos por agente. Los puntos salen de `humos` en `datos-mapas.js` y de `datos-humos.js`.
- `js/lineups.js`: `TIPO` decide si una habilidad es lineup, muro o setup.
- `js/nucleo.js`: `ROTACION` define los mapas del menú y `FUERA` los que solo tienen lineups. Al cambiar la rotación, agrega el mapa nuevo también en `datos-mapas.js`.

## Celular
- **Android:** `android/` muestra esta misma web dentro de una app. GitHub la compila sola con cada cambio en `main` (`.github/workflows/android.yml`) y la deja en la versión `android` de Releases.
- **Firma:** los secretos `ANDROID_FIRMA` y `ANDROID_CLAVE` permiten actualizar sin desinstalar. Si se pierden, hay que desinstalar la app una vez.
- **iPhone:** es la web publicada con GitHub Pages desde `main`. `manifest.webmanifest` y `sw.js` permiten instalarla y abrirla sin conexión.

## Tus datos
Jugadas, lineups y jugadores se guardan solo en tu navegador. Las jugadas se pueden exportar e importar desde la pizarra.

## Vigencia
Rotación y compos revisadas el 24 de diciembre de 2026 (parche 13.11). Los clips se eligieron y nombraron por el título de cada video. Se quitaron los publicados antes del último cambio de su zona del mapa; los marcados con `?` están en una zona que cambió y no se pudo comprobar su fecha. Combos, counters, humos y jugadas son planteamientos propios: pruébalos en partida personalizada.
