# ADR-0117: PDF también de los spots

- **Estado:** Aceptada; comprobada en el S25. Las miniaturas del mapa, cuadradas desde [ADR-0118](https://github.com/palices/daspot/blob/develop/docs/adr/0118-miniaturas-cuadradas-en-el-pdf.md)
- **Fecha:** 2026-11-26
- **Amplía:** [ADR-0114](0114-pdf-de-una-ruta.md) (el PDF de una ruta) y [ADR-0116](https://github.com/palices/daspot/blob/develop/docs/adr/0116-iconos-en-las-cifras-del-pdf.md) (las cifras con icono)
- **PRD:** RF-20 y «PDF también de los spots»
- **Backlog:** [T34](https://github.com/palices/daspot/blob/develop/docs/to-do/T34-pdf-de-la-ruta.md)

## Contexto

El botón PDF solo salía en la pantalla de una ruta propia (ADR-0114). El usuario lo buscó en la de un spot, no lo encontró y pidió que los spots también lo tengan.

Elegido por el usuario (H1):
- **el mismo PDF que el de una ruta**, en los spots propios; Global no (puede tener miles de fotos);
- **en la banda azul,** la categoría (o «Spot», con la cámara, si no tiene), las fotos, los vídeos y **el radio** («150 m»), cada uno en su píldora con icono (frente a solo categoría, fotos y vídeos, o con las visitas);
- **en el mapa,** el radio como en la app y, si lo hay, **el paseo grabado** con «Sígueme», también como en el mapa (frente a solo el radio y las fotos).

## Decisión

- **Botón:** en la pantalla de un spot o una ruta **propios** (sin `fuente`): los guardados de Cerca no lo llevan, porque sus fotos son de otros autores. Global tampoco.
- **Primera página de un spot:** la de la ruta (banda azul, logo, nombre en dos líneas, fecha, mapa con miniaturas enlazadas), con estas píldoras:
  - la categoría, con su icono de la app (`ICONOS_CATEGORIA`, ADR-0091) y su nombre; sin categoría, «Spot» con la cámara (Ionicons `camera`), como la chincheta sin categoría (ADR-0104);
  - las fotos que lleva y, si los hay, los vídeos aparte (ADR-0115);
  - el radio, «150 m», con `radius-outline` (Material Design Icons): la app no tenía icono para el radio.
- **El mapa de un spot:**
  - encuadrado en **el radio entero y todas las fotos con ubicación**, aunque estén fuera del radio;
  - **el radio**, como en la app: relleno de su color al 14 % y borde de 2 dp (capas `zonas-relleno` y `zonas-borde` del mapa), en un `polygon` del SVG con los mismos puntos con que lo dibuja el mapa (`circulo` de `src/asignacion.ts`), llevados a la imagen con la misma proyección que el resto;
  - **el paseo grabado** con «Sígueme» (todas las veces, `listarRecorridos`), con el estilo y el grosor del spot y el ancho de los spots (`anchoLinea(…, 'spot')`), y sus tramos sin señal a trazos, como la capa `paseo` del mapa;
  - lo que se está grabando en ese momento no entra (como en la ruta, ADR-0114).
- **Sin fotos ni paseo,** no se crea y se avisa: «Este spot aún no tiene fotos ni recorrido.».
- **Textos nuevos** (en los 7 idiomas): el título del aviso de la primera vez, «PDF del spot»; el aviso de un spot vacío; y el radio, «150 m».
- **Capas (ADR-0011):**
  - dominio (`src/pdfRuta.ts`): `iconoDeCategoria`, `bordeDeZona` (los puntos del borde del radio, para el encuadre y el dibujo) y `ZonaPdf` (el radio que dibuja `htmlDelPdf`); `src/iconosPdf.ts`, generado, con los iconos de las categorías, el spot y el radio;
  - caso de uso (`src/rutaEnPdf.ts`): `crearPdfDeSpot` (antes `crearPdfDeRuta`) hace el de una ruta o el de un spot;
  - la pantalla (`src/app/spot/[id].tsx`): el botón y el aviso con su título según el tipo.

## Consecuencias

- Los spots tienen el mismo PDF que las rutas, con lo suyo: categoría y radio.
- El PDF de un spot dice dónde está el spot (su radio), además de dónde se hizo cada foto y, si lo hay, por dónde se paseó con «Sígueme». El aviso de la primera vez sigue hablando solo de las fotos: queda pendiente con la fila 7 de `docs/antes-de-produccion.md` (H1).
- Los límites del PDF de una ruta valen igual para los spots: sin tope de memoria con muchas fotos y una foto ilegible lo tumba (RA-006 M2 y M3). Un spot visitado muchos años puede tener más fotos que una ruta.
- Si cambia un icono de `ICONOS_CATEGORIA`, hay que volver a ejecutar `npm run iconos:pdf`; un test comprueba que hay uno por categoría.
- `src/iconosPdf.ts` pasa de unos 60 KB a unos 110 KB (21 iconos).
- Comprobado con una maqueta del HTML en Edge sin pantalla (el mismo Chromium de `expo-print`): el radio, el paseo y las píldoras salen como se eligieron.

