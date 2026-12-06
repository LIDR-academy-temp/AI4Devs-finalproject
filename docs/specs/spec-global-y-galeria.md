# Global y la galería

- **Capacidad:** Global y galería

Empezar sin registro, el permiso de las fotos y Global, el spot que reúne toda la galería.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** `src/importar.ts`, `src/galeria.ts`, `src/componentes/ImportacionGaleria.tsx`, `src/componentes/PermisoGaleria.tsx`
- **Pruebas:** aún no hay.
- **ADR:** ninguno.

## Qué es

- ✓ Acceso a la galería explicado en lenguaje llano; si se niega, la app explica para qué lo necesita.
- Onboarding sin registro ni contraseña: permiso de notificaciones y un email para avisos; el email se confirma con un código la primera vez que se publica.
- ✓ **Global, un spot más:** importación de toda la galería en segundo plano (fecha y GPS de fotos y vídeos, sin copiarlos), incremental, reanudable y con progreso; sale el primero en las listas y no se edita ni se borra; en el mapa no se ve hasta elegirlo, y entonces enseña todas las fotos con ubicación, agrupadas al alejar.

## Requisitos

- [RF-01](../requisitos/rf-01-empezar-sin-registro.md): Quiero empezar sin registrarme · Must · Parcial: permiso de fotos
- [RF-02](../requisitos/rf-02-global-en-el-mapa.md): Quiero ver todas mis fotos en el mapa el primer día · Must · Hecho (rendimiento sin medir en release)

