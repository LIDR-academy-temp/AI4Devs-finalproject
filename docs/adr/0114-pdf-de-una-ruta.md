# ADR-0114: PDF de una ruta, con el mapa y las fotos enlazadas

- **Estado:** Aceptada; comprobada en el S25 (las tres versiones, con «De piscina»). Sustituida en parte por [ADR-0115](https://github.com/palices/daspot/blob/develop/docs/adr/0115-fotos-y-videos-por-separado-en-las-cifras.md): la cifra del PDF dice las fotos que lleva y los vídeos aparte. Ampliada por [ADR-0116](https://github.com/palices/daspot/blob/develop/docs/adr/0116-iconos-en-las-cifras-del-pdf.md): las cifras, en píldoras con icono; y por [ADR-0117](0117-pdf-tambien-de-los-spots.md): también los spots tienen PDF. Sustituida en parte por [ADR-0118](https://github.com/palices/daspot/blob/develop/docs/adr/0118-miniaturas-cuadradas-en-el-pdf.md): las miniaturas del mapa son cuadradas.
- **Fecha:** 2026-11-25
- **Amplía:** [ADR-0011](0011-arquitectura-por-capas.md) (capas nuevas: `pdfRuta.ts`, `rutaEnPdf.ts` y `pdf.ts`)
- **PRD:** RF-20 y «PDF de una ruta»
- **Backlog:** [T34](https://github.com/palices/daspot/blob/develop/docs/to-do/T34-pdf-de-la-ruta.md)

## Contexto

El usuario pidió poder crear un PDF de una ruta: el nombre arriba, la imagen del mapa que cubra la ruta y los puntos de las fotos como enlaces internos a sus páginas, dentro del mismo PDF. Compartirlo después «ya es cosa suya».

Lo eligió él entre las opciones propuestas (H1):

- **Botón:** «PDF», con el icono de PDF, en la fila de acciones de la pantalla de la ruta. Solo en las rutas propias: las de Cerca no lo llevan, porque sus fotos son de otros autores.
- **Primera página:** el nombre, las cifras de la lista (si se grabó con «Sígueme») y la fecha. Debajo, el mapa, siempre con el tema Claro (en la segunda versión, el Clásico), con la línea como en la app y cada foto como un círculo numerado (en la segunda versión, una miniatura).
- **Fotos:** una por página, con su número, su fecha y hora y «Volver al mapa». Los vídeos no entran.
- **Aviso y progreso:** un aviso de privacidad la primera vez, y el progreso mientras se crea.
- **Sin conexión:** se avisa y no se crea.
- **Al terminar:** el menú de compartir del móvil.

**Segunda versión, el mismo día.** Tras probar el primer PDF con «De piscina» («no está mal la verdad para ser una primera versión»), el usuario pidió dos cambios:
- **Etiquetas sin solaparse:** con 18 fotos en dos sitios, y varias con el mismo punto GPS, los números se tapaban. Ahora se separan de su punto, con una línea fina y una flecha hasta el sitio exacto. En vez de un círculo va una miniatura de la foto. Entre las opciones propuestas (H1) eligió:
  - miniatura redonda de 13 mm con su número en una pastilla;
  - todas separadas de su punto, también las sueltas;
  - una línea gris oscuro con flecha hasta un puntito del color de la ruta.
- **Mapa con color:** el tema Clásico, el de base, en vez del Claro («incoloro»).

**Tercera versión, el 2026-11-26.** Tras ver la segunda en el móvil, el usuario pidió:
- **Miniaturas más lejos de su punto:** algunas quedaban casi encima de su flecha. «Me parece coherente alejar, ya el usuario verá la flecha». Entre tres maquetas (unos 10, 15 o 20 mm de flecha a la vista) eligió la de **unos 20 mm**.
- **El logo de DaSpot arriba a la derecha, solo en la primera página**, con «un poco de formato atractivo, ya que el resto son fotos». Entre tres maquetas (logo en color con las cifras en píldoras, banda azul o sobria) eligió la **banda azul DaSpot**.
- **Nombre largo:** con 4 o 5 líneas, la primera página no cabía en una. Eligió **cortarlo en dos líneas con «…»**, frente a bajar la letra o dejarlo.

## Decisión

### Cómo se hace el PDF

- **HTML convertido en PDF con `expo-print`.** En Android lo genera el WebView, que es Chromium: conserva los enlaces internos (`<a href="#foto-3">` hacia `id="foto-3"`) y escribe cualquier texto, también acentos, polaco o emojis en el nombre de la ruta.
  - Se descartó **`pdf-lib`** (JavaScript puro). Con sus fuentes de serie no escribe el polaco ni los emojis; habría que meter una fuente propia y dibujar a mano cada página y cada enlace.
- **Página A4** (595 × 842 a 72 ppp) con 14 mm de margen. El dominio fija los tamaños en mm.

### La primera página

- **Banda azul de borde a borde** (`#0B3D75`, el azul de las letras del logo), con el nombre en blanco (24 pt), y debajo las cifras y la fecha en azul claro.
  - El nombre va en **dos líneas como mucho**, con «…» (`-webkit-line-clamp`). El título del documento lleva el nombre entero.
- **El logo, a la derecha de la banda, en blanco y en vectorial** (34 mm de ancho). Solo en esta página.
  - Sale de los trazados de `scripts/iconos/logo-daspot.svg` (ADR-0098), copiados en `src/logoDaspot.ts` (dominio). Un test comprueba que siguen siendo los mismos.
  - Se descartaron los PNG de `assets/` (`marca-blanca.png`): habría que leerlos como fichero en el adaptador y, al imprimir, se verían peor que un vectorial.
- **El mapa**, debajo, con las esquinas redondeadas (3 mm) y una sombra suave.

### La imagen del mapa

- La hace **MapLibre sin pantalla**: `StaticMapImageManager.createImage`, de la versión 11 que ya usa la app.
  - Recibe un centro y un zoom calculados por el dominio (`encuadreDeImagen`), con 520 × 600 dp.
  - El margen es 1,2 veces el diámetro de una miniatura, para dejarles sitio en los bordes.
  - Usa el tema **Clásico** (`liberty` de OpenFreeMap), el de base de la app.
- **Sin línea ni fotos:** van encima.
  - La línea, las flechas y los puntitos, en un SVG.
  - Las miniaturas, en enlaces `<a>`.
  - Su posición sale de la misma proyección Mercator que usa MapLibre (`enImagen`, 512 dp de mundo a zoom 0), así que coinciden con el mapa.
- **Las miniaturas no se tapan** (`colocarEtiquetas`, en el dominio). Miden 13 mm (unos 37 dp de la imagen).
  - Cada una, por orden, busca sitio en espiral alrededor de su punto: empieza a 2,2 diámetros de él (`DISTANCIA_ETIQUETA`; en la segunda versión, a uno), hacia el centro del mapa, y se abre a los lados y hacia fuera. Así se ven unos 20 mm de flecha.
  - Un sitio vale si:
    - está dentro del mapa;
    - está a más de 1,12 diámetros de otra miniatura;
    - no tapa el sitio exacto de ninguna foto.
  - Prefiere un sitio en el que su línea no pase por otra miniatura ni ella tape la línea de otra. Si no lo hay a menos de tres diámetros más allá del primer anillo, se queda con el primero que valga.
  - Sale siempre igual con los mismos puntos.
- **Las flechas y los puntitos:**
  - la línea sale del borde de la miniatura, gris oscuro (`#33404d`, 1 dp), con una flecha (`marker` de SVG);
  - acaba en el puntito del sitio exacto, del color de la ruta (3 dp de radio) con borde blanco;
  - el número va en una pastilla del color de la ruta, arriba a la derecha de la miniatura.
- **La línea es la del mapa:**
  - lo grabado, con el color, el estilo y el grosor de la ruta (ADR-0088), y los tramos sin señal, finos y a trazos (ADR-0107);
  - sin nada grabado, las fotos y vídeos con ubicación por orden de hora;
  - los guiones del SVG son los de `GUIONES_LINEA`, multiplicados por el ancho de la línea.
- **Créditos:** debajo del mapa, «© OpenStreetMap · © OpenMapTiles · OpenFreeMap».
- **Sin respuesta del mapa:** el módulo nativo de MapLibre no responde si no puede bajar las teselas (en Android solo lo escribe en el log). Por eso:
  - antes de empezar, se pide el estilo del mapa, con 8 s de plazo. Es un GET: el estilo pesa poco, y no todos los servidores admiten `HEAD`;
  - y la imagen tiene 45 s de plazo.
  - Si falla cualquiera de las dos, sale el aviso «sin conexión».

### Las fotos

- Se reducen una a una con **`expo-image-manipulator`** (`maxWidth` y `maxHeight` de 1600) y van al HTML como JPEG al 80 %, en una URI `data:`. Así, a página entera se ven nítidas y el PDF no pesa cientos de MB.
- De la misma lectura sale su **miniatura** para el mapa (200 px el lado corto), recortada en redondo con CSS.
- Van ordenadas por la hora; los números de las miniaturas son los de sus páginas.
- Una foto sin ubicación tiene su página, pero no su miniatura en el mapa.
- El JPEG reducido no lleva el EXIF del original, ni su GPS ([S19](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S19-pdf-de-la-ruta-lleva-ubicaciones.md)). Comprobado en un PDF de la release: las fotos HDR del Samsung conservan solo su mapa de ganancia y un EXIF mínimo (la versión), sin nada del usuario.

### El fichero

- `expo-print` crea el PDF en la caché; se mueve a `cache/pdf/<nombre de la ruta>.pdf` (`nombreDeFichero`), antes borrando el anterior.
- Después, `expo-sharing` abre el menú de compartir con `application/pdf`.
- `expo-sharing` se añadió **sin su plugin**: el plugin sirve para recibir lo que comparten otras apps y aquí no hace falta.

### Capas (ADR-0011)

- **Dominio puro:** `src/pdfRuta.ts`, con el encuadre, la posición en la imagen, el nombre del fichero y el HTML (escapa los textos del usuario), y `src/logoDaspot.ts`, con el logo. Lo prueba `tests/pdfRuta.test.ts`.
- **Caso de uso:** `src/rutaEnPdf.ts`. Lee la ruta, sus fotos y lo grabado; ordena la línea y las fotos y pide las imágenes. También guarda el aviso aceptado, en el ajuste `aviso_pdf_aceptado`.
- **Adaptador:** `src/pdf.ts`, con MapLibre, `expo-image-manipulator`, `expo-print`, `expo-file-system` y `expo-sharing`.
- **Pantalla:**
  - el botón y el progreso van en `src/app/spot/[id].tsx`;
  - el progreso usa el aviso de la pantalla: «Creando el PDF… 3 de 12 fotos»;
  - el aviso de privacidad va en `src/componentes/avisoPdf.ts`;
  - `BotonAccion` acepta ahora un icono de MaterialCommunityIcons (`file-pdf-box`).
- **Cifras:** la pantalla las calcula con `cifrasGrabadas` y se las pasa al caso de uso.
- **Posición del botón:** después de Añadir y antes de Mapa.

## Consecuencias

- El usuario saca una ruta de DaSpot en un fichero que puede guardar, imprimir o mandar. DaSpot no lo envía por su cuenta.
- **Tres dependencias nativas nuevas** (MIT, de Expo): hay que recompilar. Las licencias están en `src/licencias-terceros.json`.
- **Sin conexión no hay PDF.** Con muchas fotos, el HTML crece mucho (unos 0,3–0,5 MB por foto) y tarda: queda por medir en el móvil.
- Lo que se esté grabando en ese momento con «Sígueme» no entra hasta que termina: la línea es la ya guardada en la ruta.
- **Comprobado en el S25** con «De piscina» (18 fotos):
  - primera versión: 19 páginas, 4,3 MB y 36 enlaces internos;
  - segunda versión: el usuario la dio por buena;
  - tercera versión: maqueta en Edge (19 páginas y 36 enlaces, también con un nombre de 120 letras); en el S25, el usuario la dio por buena.
- **Sin medir:** el tamaño y el tiempo con muchas más fotos (50 o 100).

