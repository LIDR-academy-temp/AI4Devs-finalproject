# Sistema de diseño

Los tokens, las reglas y lo que los vigila (S12). La fuente es `apps/web/src/app/globals.css`: si este documento y ese fichero no coinciden, manda el fichero.

## Tokens

Color, en claro y en oscuro. El oscuro sigue a `prefers-color-scheme` del sistema; no hay selector propio.

| Token       | Claro     | Oscuro    | Para qué                                              |
| ----------- | --------- | --------- | ----------------------------------------------------- |
| `bg`        | `#fafafa` | `#0b0f17` | Fondo de la página. `themeColor` del layout lo repite |
| `fg`        | `#111827` | `#e5e7eb` | Texto                                                 |
| `muted`     | `#6b7280` | `#9ca3af` | Texto secundario                                      |
| `card`      | `#ffffff` | `#111827` | Fondo de tarjetas y paneles                           |
| `border`    | `#e5e7eb` | `#1f2937` | Bordes                                                |
| `accent`    | `#1d4ed8` | `#60a5fa` | Botones, enlaces, foco, chips de categoría            |
| `accent-fg` | `#ffffff` | `#0b0f17` | Texto sobre `accent`                                  |
| `danger`    | `#dc2626` | `#f87171` | Errores y acciones destructivas                       |
| `danger-fg` | `#ffffff` | `#0b0f17` | Texto sobre `danger`                                  |

Contraste del acento, medido (WCAG AA pide 4,5:1 para texto normal):

| Uso                                        | Claro | Oscuro |
| ------------------------------------------ | ----- | ------ |
| `accent-fg` sobre un botón `accent`        | 6,70  | 7,54   |
| `accent` como texto sobre `bg`             | 6,42  | 7,54   |
| `accent` como texto sobre `card`           | 6,70  | 6,98   |
| `accent` en un chip `bg-accent/10` (12 px) | 5,72  | 5,97   |

Tipografía: `--font-sans` (la del sistema) y `--font-mono` (código del README). Tamaños, pesos, espaciado y radios salen de la escala de Tailwind: `text-sm`, `p-4`, `rounded-lg`. Ningún componente usa un tamaño arbitrario (`text-[13px]`).

## Reglas

- **Ningún color fuera de los tokens** en `apps/web/src`: ni clases de la paleta de Tailwind (`text-white`, `bg-blue-600`) ni literales (`#hex`, `rgb()`). La única excepción es `themeColor` del layout, que Next necesita en literal y tiene que ser igual a `bg`. Lo comprueba `scripts/verificar-docs.mjs`.
- **Un token nuevo** entra en `globals.css` con su valor en claro y en oscuro, en esta tabla, y con su contraste medido si lleva texto.
- **Un bloque que hace scroll** se puede recorrer con el teclado (`tabIndex={0}`).

## Lo que lo vigila

| Qué                    | Dónde                                                                                                                                                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colores solo de tokens | `scripts/verificar-docs.mjs` · «Ningún componente usa un color fuera de los tokens»; mutaciones `color-fuera-de-tokens` y `theme-color-desfasado`                                                                 |
| Accesibilidad          | `apps/web/e2e/accesibilidad.e2e.ts`: axe en login, inicio con el buscador, detalle y búsqueda, en claro y en oscuro, a escritorio y a móvil. Cero violaciones `serious` o `critical`. Mutación `contraste-acento` |
| Regresión visual       | `apps/web/e2e/visual.e2e.ts`: las mismas pantallas, en claro y en oscuro, a 375 px y a 1280 px; 16 capturas                                                                                                       |

## Las líneas base visuales

Son las de Linux en CI (`apps/web/e2e/visual.e2e.ts-snapshots/*-linux.png`). La fuente del sistema cambia de una máquina a otra, y una línea base de otro sistema no compara nada: en Windows y macOS la prueba se salta y lo dice.

Para fijarlas o renovarlas tras un cambio visual buscado:

1. Borrar las capturas que cambian, o todas, y hacer push. El job «Lo que se ve en pantalla» falla y sube el artefacto `trazas-e2e` con las capturas nuevas en `apps/web/e2e/visual.e2e.ts-snapshots/`.
2. Descargarlo: `gh run download <run-id> -n trazas-e2e`.
3. **Revisar cada captura a mano** antes de fijarla, como si fuera la pantalla en producción. Una línea base con un defecto lo protege.
4. Copiarlas a `apps/web/e2e/visual.e2e.ts-snapshots/` y commitearlas.

Lo que cambia entre ejecuciones va tapado en magenta: el email de la cuenta, las fechas relativas y las fechas de hoy. A 375 px, la barra de navegación fija sale a la altura de la pantalla en la captura de página entera, no al final: es como Playwright compone `fullPage`.
