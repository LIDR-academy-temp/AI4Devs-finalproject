# ADR-0012 · Los teléfonos se normalizan con libphonenumber, región Argentina

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
El link `wa.me` es la función central del producto y solo funciona con el número en formato internacional de WhatsApp. Los celulares argentinos se escriben de muchas formas: `11 15-1234-5678`, `011 15 1234-5678`, `+54 9 11 1234 5678`, `351 15 123-4567`. Para WhatsApp el formato correcto lleva el `9` después del `54` y **sin** el `15`: `+5491112345678`. Un error manda el aviso a otra persona (un problema de privacidad, no solo de producto) y además rompe la detección de clientes duplicados.

## Decisión
1. Se usa la librería **`github.com/nyaruka/phonenumbers`** (port de Go de libphonenumber de Google), con región por defecto `AR`.
2. Se acepta solo un número **móvil** válido; se guarda en E.164 con el `9` de celular (`+549…`) y sin el `15`.
3. La pantalla muestra el número normalizado ("Se va a guardar como +54 9 11 1234-5678") antes de guardar, para que el dueño lo confirme.
4. Cuando el número no dice si es celular (sin `15` ni `9`), libphonenumber no lo puede saber: la pantalla pregunta "¿Es celular?" y, con sí, se le agrega el `9`.
5. Los casos de la tabla de abajo son tests de la función `customers.NormalizePhone`; el comportamiento exacto de la librería en cada caso se confirma con esos tests antes de dar el ticket por terminado.

| Entrada | Resultado |
|---|---|
| `11 15-1234-5678` | `+5491112345678` |
| `11 2345-6789` o `011 2345-6789` (sin 15 ni 9) | Se pregunta "¿Es celular?": con sí, `+5491123456789`; con no, `422` |
| `011 15 1234-5678` | `+5491112345678` |
| `+54 9 11 1234 5678` | `+5491112345678` |
| `351 15 123-4567` | `+5493511234567` |
| `4123-4567` (fijo sin área) | `422`: "Cargá el celular con código de área" |

## Alternativas descartadas
- **Expresiones regulares propias:** las reglas de códigos de área argentinos (de 2 a 4 dígitos) y del `15` son justo lo que una regex propia hace mal.
- **Guardar el texto tal como se escribió:** obliga a normalizar en cada link y deja pasar duplicados.

## Consecuencias
- ✅ El aviso llega al número correcto y los duplicados se detectan.
- ⚠️ Una dependencia más; está mantenida y no hace llamadas externas.
- ⚠️ Los números de otros países se aceptan solo si se escriben con `+` y código de país.
