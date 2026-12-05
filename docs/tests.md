# Tests de DaSpot

He separado las reglas de la app de las funciones del móvil para poder comprobar buena parte del comportamiento sin abrir Android. Uso `node:test` y `node:assert/strict`: preparo datos, ejecuto una función y comparo el resultado con lo esperado.

## Tests creados

La carpeta `tests/` contiene 19 archivos. Puede consultar su código mediante los enlaces al repositorio privado; aquí explico qué comprueban.

| Archivo | Qué comprueba |
| --- | --- |
| [asignacion.test.ts](https://github.com/palices/daspot/blob/develop/tests/asignacion.test.ts) | Tipos de ruta, radio, distancias, asignación al spot más cercano y visitas por día local. |
| [aspecto.test.ts](https://github.com/palices/daspot/blob/develop/tests/aspecto.test.ts) | Modo claro, oscuro y automático; colores y contraste de textos, bordes y créditos del mapa. |
| [cerca.test.ts](https://github.com/palices/daspot/blob/develop/tests/cerca.test.ts) | Teselas y consultas Overpass; unión y filtros de rutas; fotos de Commons, Wikidata y Mapillary; dominios permitidos, miniaturas y archivos guardados. |
| [chinchetas.test.ts](https://github.com/palices/daspot/blob/develop/tests/chinchetas.test.ts) | Qué spots y fotos aparecen según la selección y la marcha; posición del marcador y foto más cercana al inicio. |
| [direcciones.test.ts](https://github.com/palices/daspot/blob/develop/tests/direcciones.test.ts) | Texto de direcciones, limpieza de búsquedas, resultados repetidos, coordenadas inválidas y límite de resultados. |
| [encuadre.test.ts](https://github.com/palices/daspot/blob/develop/tests/encuadre.test.ts) | Espacio disponible del mapa, proyección Mercator, centro y zoom para que el panel no tape el recorrido. |
| [iconosDeTipo.test.ts](https://github.com/palices/daspot/blob/develop/tests/iconosDeTipo.test.ts) | Iconos de las categorías de spot y tipos de ruta, incluidos los valores por defecto. |
| [idioma.test.ts](https://github.com/palices/daspot/blob/develop/tests/idioma.test.ts) | Idioma del móvil, equivalencias del noruego, idioma de respaldo, etiquetas regionales y plurales. |
| [localizadores.test.ts](https://github.com/palices/daspot/blob/develop/tests/localizadores.test.ts) | Servidor Traccar, token, autenticación, identificador del aparato, posiciones, recorrido, estado y batería. Función prevista para retirada de la primera versión. |
| [marcha.test.ts](https://github.com/palices/daspot/blob/develop/tests/marcha.test.ts) | Fin automático a medianoche, caducidad, asignación por hora y distinción entre fotos de cámara y otros archivos. |
| [paleta.test.ts](https://github.com/palices/daspot/blob/develop/tests/paleta.test.ts) | Colores por spot, prioridad del color elegido, paleta disponible y opciones de dibujo de la línea. |
| [parametrosMapa.test.ts](https://github.com/palices/daspot/blob/develop/tests/parametrosMapa.test.ts) | Parámetros de navegación: spot, foto, ubicación, consentimiento, apertura de SpotCam y limpieza al volver al mapa. |
| [pdfRuta.test.ts](https://github.com/palices/daspot/blob/develop/tests/pdfRuta.test.ts) | Encuadre, miniaturas, nombre de archivo, HTML del PDF, variantes de spot y ruta, iconos y logo. |
| [periodos.test.ts](https://github.com/palices/daspot/blob/develop/tests/periodos.test.ts) | Agrupación por año y mes, orden, recuento y filtros de fotos por periodo. |
| [prd.test.ts](https://github.com/palices/daspot/blob/develop/tests/prd.test.ts) | Índice de documentos funcionales, RF sin duplicar, criterios y escenarios, y existencia del código, los tests y los ADR referenciados. |
| [recorrido.test.ts](https://github.com/palices/daspot/blob/develop/tests/recorrido.test.ts) | Orden temporal de fotos, anterior y siguiente, y orden por posición a lo largo de un trazado. |
| [sigueme.test.ts](https://github.com/palices/daspot/blob/develop/tests/sigueme.test.ts) | Niveles GPS, posiciones guardadas, precisión, saltos y suavizado; posición a una hora, distancias, duración, dibujo y pérdida de señal. |
| [tutorial.test.ts](https://github.com/palices/daspot/blob/develop/tests/tutorial.test.ts) | Pasos, condiciones para avanzar, contenido visible, progreso guardado, formularios, huecos y mensajes de ayuda, y modo travesía. |
| [visor.test.ts](https://github.com/palices/daspot/blob/develop/tests/visor.test.ts) | Giro por gravedad, gestos con imagen girada, cambio de foto, zoom, doble toque y límites de desplazamiento. |

## Ejemplos concretos

| Situación | Resultado esperado | Test |
| --- | --- | --- |
| Una foto cae dentro del radio de dos spots | Se asigna al de centro más cercano | `asignacion.test.ts`, `spotParaPunto` |
| Una foto queda fuera de todos los radios | Queda solo en Global | `asignacion.test.ts`, `spotParaPunto` |
| Se deja de seleccionar un spot | Vuelven las chinchetas de todos los spots y rutas | `chinchetas.test.ts`, `chinchetasDelMapa` |
| Una marcha sigue activa al acabar el día | Caduca al final del día en que empezó | `marcha.test.ts`, `finAutomatico` y `caducada` |
| El GPS salta 60 metros en dos segundos andando | Se descarta el salto; el criterio cambia según el transporte | `sigueme.test.ts`, `quitarSaltos` |
| Una foto tiene una hora entre dos posiciones GPS | Se interpola su posición; un hueco largo y lejano no se rellena inventando una posición | `sigueme.test.ts`, `posicionALaHora` |
| Se pierde señal en medio del recorrido | Se separa la línea grabada y se representa el tramo sin señal con una recta diferenciada | `sigueme.test.ts`, `trazadoGrabadoDe` |
| Commons devuelve una foto de otro dominio o sin HTTPS | Se descarta esa dirección | `cerca.test.ts`, `fotosDeCommons` |
| La misma foto externa se guarda en dos elementos | Cada elemento tiene su propio archivo para no interferir al borrar uno | `cerca.test.ts`, `rutaDeFotoGuardada` |
| Se pasa a la foto siguiente en una ruta hacia el oeste | Se mantiene el orden temporal, sin invertir las flechas | `recorrido.test.ts`, `fotoAlLado` |
| El móvil queda casi plano o en diagonal | El visor mantiene el giro anterior para evitar saltos | `visor.test.ts`, `giroPorGravedad` |
| Se añade un RF a un documento funcional | Debe aparecer en el índice, tener criterios y escenarios y no repetirse en otro archivo | `prd.test.ts` |

## Cómo ejecutarlos

Desde la raíz del repositorio de la aplicación, con las dependencias instaladas:

```powershell
npm test
```

El script de `package.json` ejecuta:

```text
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test "tests/**/*.test.ts"
```

Para comprobar solo un área puede ejecutar, por ejemplo:

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/sigueme.test.ts
```

Además de los tests, compruebo los tipos y el lint:

```powershell
npx tsc --noEmit
$env:CI = '1'
npx expo lint
```

Estos comandos se ejecutan en el repositorio de la app. Aquí incluyo la explicación de los tests, sin copiar sus archivos TypeScript ni las dependencias. La prueba del PRD necesita el árbol completo de documentación del proyecto.

## Resultados y trabajo pendiente

En el cierre del visor del **2 de diciembre de 2026** pasaron **360 pruebas**, TypeScript y lint; también probé el visor en el S25. El [historial de desarrollo](evidencias-prompts.md) recoge ese cierre. La cifra corresponde a aquella ejecución, no a contar los archivos ni a una ejecución nueva de esta entrega.

Los 19 archivos del inventario corresponden al estado revisado el 3 de diciembre. Incluyen `localizadores.test.ts` y casos de Traccar en mapa y tutorial. Su retirada está prevista en [ADR-0155](adr/0155-sin-localizadores-gps-en-la-primera-version.md); cuando la complete cambiará el conjunto de pruebas.

Los tests automáticos comprueban principalmente reglas y cálculos. También necesito probar en el móvil los permisos, la cámara, la grabación con la pantalla apagada, la generación real del PDF y el rendimiento con galerías grandes. Las pruebas de Cerca trabajan con consultas y respuestas de ejemplo: no garantizan la disponibilidad de los servicios externos. Las del PDF comprueban su composición, pero no sustituyen la revisión del archivo generado.

Me quedan pruebas de integración para las migraciones SQLite y su concurrencia con el GPS, además de las del futuro backend de mini webs. Los [tickets de la memoria](../readme.md#6-tickets-de-trabajo) recogen esos trabajos. No he medido un porcentaje de cobertura.

