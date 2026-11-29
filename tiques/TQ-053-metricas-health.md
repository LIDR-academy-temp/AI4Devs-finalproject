---
id: TQ-053
titulo: Métricas de operación y health checks (RNF-24)
tipo: feature
prioridad: P1
estimacion: M
estado: abierto
refiere_a: RNF-24, ISSUE-100/103 (heredadas)
parte_de: TQ-051
rama: feature/entrega-2-ol-gt
creado: 2026-11-29
actualizado: 2026-11-29
---

# TQ-053 — Métricas de operación y health checks

## Objetivo

El operador ve de un vistazo la salud del día de carrera: latencia de procesado de marcas,
profundidad de la cola de broadcast, actividad de las estaciones (última marca por
dispositivo) y estado del recálculo, más un health check de infraestructura (BD, Redis,
Reverb).

## Contexto

- Reutiliza los logs JSON de TQ-052 (eventos con contexto) para lo derivable.
- Horizon ya expone sus métricas; lo que falta es la vista de operación unificada.
- Riesgo conocido: la introspección exacta de conexiones Reverb puede no ser viable — si no
  lo es, DEFER documentado y métrica proxy (actividad de canales).

## Contratos públicos

- `App\Actions\Ops\GetOpsMetrics` → métricas derivadas del sistema.
- Pantalla mínima del panel con permiso propio (`platform.manage` u otro del catálogo).
- Health check del operador: BD + Redis + Reverb TCP.

## Tareas

- [ ] Prueba roja: Action de métricas + ruta/pantalla + health.
- [ ] Action + pantalla + permiso.
- [ ] Verificar: ./vendor/bin/pint && ./vendor/bin/phpstan analyse && ./vendor/bin/pest
- [ ] DETENERSE: presentar los cambios para revisión y sugerir mensaje de commit;
      no continuar con otra actividad sin aprobación

## Criterios de aceptación

- [ ] Las métricas reflejan datos reales del sistema (prueba con datos sembrados).
- [ ] El health check distingue BD/Redis/Reverb caídos (prueba).
- [ ] 403 sin el permiso; invitados al login (prueba).

## Bitácora

| Fecha | Estado | Nota |
|-------|--------|------|
| 2026-11-29 | abierto | Creado como fase 2 de TQ-051 (corte aprobado); arranca al cerrar TQ-052. |
