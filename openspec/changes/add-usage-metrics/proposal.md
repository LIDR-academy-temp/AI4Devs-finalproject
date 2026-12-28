# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado. Los cambios del MVP son `add-email-auth`, `add-dive-records`, `add-dive-photos`, `add-my-dives`, `add-dive-discovery` y `add-dive-sharing`.

## Why

El éxito del MVP se mide por demostración, pero el PRD pide además unas métricas básicas de referencia (M-1 a M-4): cuántos se registran y cómo, cuánto contenido público se crea, cuántas veces se pulsa compartir y si compartir atrae registros. Este cambio cuenta esos eventos sin guardar datos personales y deja consultar los totales por semana. Es la épica **E9 — Medición**, la última del MVP.

**Cubre:**
- épica E9, historias **HU-72 a HU-76**, y los requisitos **RF-59** y **RF-60**;
- las métricas **M-1 a M-4** del PRD (§9.2);
- los criterios de recuento que dejaron para E9 los cambios anteriores: HU-53 CA-8, HU-54 CA-7 y HU-58 CA-10.

**Depende de** `add-language-preference` y, a través de él, de los cambios de E1 a E8. Los puntos donde se cuenta ya existen: el registro con email y con Google, la creación de inmersiones, `POST /api/dives/:id/share` y la vista previa.

## What Changes

- **Qué se cuenta** (HU-72 a HU-75):
  - **registros completados**, por método (email o Google). No cuentan los abandonados, los que dan error, el registro con Google sin terminar, iniciar sesión ni vincular Google a una cuenta existente. Volver a registrarse tras una baja sí cuenta;
  - **inmersiones creadas**, por la visibilidad que tienen al crearse. Editarlas, cambiar su visibilidad, ocultarlas o eliminarlas no cambia el recuento;
  - **pulsaciones de compartir**, por red, cada vez y aunque no se publique. No cuentan si se impide compartir ni al abrir un enlace;
  - **registros iniciados desde una vista previa**: al pulsar «Crear cuenta» en la vista previa, una vez por visita. No cuentan iniciar sesión, solo mirar, pulsar desde «inmersión no disponible» ni abrir el enlace con sesión;
  - **registros completados desde una vista previa**: los que terminan en la misma visita en que se iniciaron desde una vista previa, con email o con Google. No cuentan si resulta que ya tenía cuenta.
- **Cada evento cuenta una sola vez**, aunque se pulse varias veces o se reintente.
- **Contar no estorba**: si falla el recuento, la acción se completa con normalidad y sin avisos.
- **Sin datos personales**: solo se guardan totales por semana y evento. Nunca quién, qué inmersión, a quién se envía ni ningún identificador. Por eso los totales no cambian con las bajas ni con las eliminaciones.
- **Las acciones de los administradores cuentan** como las de cualquiera.
- **Totales semanales** (HU-76):
  - el equipo los consulta con un script del backend, sin ninguna pantalla en la aplicación ni ruta en la API;
  - semanas de lunes a domingo en UTC, con todo el histórico, las semanas sin actividad con ceros y la semana en curso marcada;
  - el desglose de las cinco métricas y el porcentaje de inmersiones públicas.
- **Sin analítica de terceros**: no se envía nada a ningún servicio externo.

## Capabilities

### New Capabilities
- `usage-metrics`: qué eventos se cuentan, cuándo, una sola vez, sin estorbar y sin datos personales.
- `weekly-metrics-report`: cómo se agrupan por semana y cómo los consulta el equipo.

### Modified Capabilities
- Ninguna en `openspec/specs/`. El botón «Crear cuenta» de la vista previa de `add-dive-sharing` pasa a enviarse a través del servidor para contarlo. Esa especificación aún no está archivada.

## Impact

- **Base de datos**: tabla `WeeklyMetric` (semana, evento y total), sin relación con ninguna otra.
- **Backend**:
  - `MetricsService.increment(metric)`, que se llama después de confirmar el registro (con email y con Google), la creación de una inmersión y el permiso para compartir;
  - ruta `POST /api/public/preview-signup`, con una cookie firmada de visita;
  - script `metrics:weekly`.
- **Frontend**: el botón «Crear cuenta» de la vista previa es un formulario que se envía al servidor.
- **Dependencias**: ninguna nueva.

## Fuera de este cambio

- Una pantalla de métricas, analítica de terceros, saber qué inmersiones se comparten más o qué inmersión trajo cada registro: fuera del MVP o descartados por el PRD.
- Medir el uso real de WhatsApp y Facebook tras pulsar (M-3 mide la intención).
