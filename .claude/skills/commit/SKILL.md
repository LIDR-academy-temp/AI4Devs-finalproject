---
name: commit
description: Crea un commit con los cambios del repositorio, con un mensaje que cumple Conventional Commits. Solo la lanza el usuario con /commit.
disable-model-invocation: true
argument-hint: "[indicaciones opcionales sobre qué incluir o cómo describirlo]"
---

# Commit

Crea **un** commit en el repositorio. El mensaje **debe seguir [Conventional Commits 1.0.0](https://www.conventionalcommits.org/es/v1.0.0/)**.

Indicaciones del usuario: $ARGUMENTS

## Pasos

1. **Revisa el estado:** `git status`, `git diff --staged`, `git diff` y `git branch --show-current`. Lee también el contenido de los ficheros nuevos.
2. **Comprueba la rama.** Si es `main`, avisa y pregunta antes de seguir.
3. **Decide qué entra:**
   - Si ya hay ficheros preparados (staged), usa solo esos.
   - Si no, propón los ficheros que forman un mismo cambio. No uses `git add .` ni `git add -A`: añade cada ruta de forma explícita.
   - Si hay cambios sin relación entre sí, propón separarlos en varios commits.
4. **Busca secretos.** No incluyas ficheros `.env`, claves, tokens ni credenciales. Si encuentras alguno, detente y avisa.
5. **Propón** la lista de ficheros y el mensaje completo, y **espera la confirmación del usuario**.
6. **Crea el commit** y enseña el resultado con `git log -1 --stat`.

## Formato del mensaje

```
<tipo>(<ámbito opcional>): <descripción>

[cuerpo opcional]

[pie opcional]
```

### Tipos

| Tipo | Para qué |
|---|---|
| `feat` | Funcionalidad nueva |
| `fix` | Corrección de un error |
| `docs` | Solo documentación |
| `style` | Formato, sin cambios de comportamiento |
| `refactor` | Reorganización de código que no corrige errores ni añade funciones |
| `perf` | Mejora de rendimiento |
| `test` | Añadir o corregir pruebas |
| `build` | Dependencias o sistema de construcción |
| `ci` | Integración continua |
| `chore` | Mantenimiento que no encaja en los anteriores |
| `revert` | Deshacer un commit anterior |

### Ámbitos habituales
`prd`, `openspec`, `frontend`, `backend`, `agents`, `readme`.

### Reglas
- Tipo y ámbito en minúsculas. Descripción y cuerpo en **español**.
- La descripción es breve, no empieza en mayúscula salvo nombres propios o siglas, y no termina en punto.
- La primera línea no pasa de **72 caracteres**.
- El cuerpo va separado por una línea en blanco y explica **qué** cambia y **por qué**.
- Un cambio incompatible se marca con `!` antes de los dos puntos y con un pie `BREAKING CHANGE: <explicación>`.
- Si el cambio cubre requisitos del PRD, cítalos en el pie: `Refs: E2, RF-15`.
- Si el entorno indica líneas de atribución para los commits, van al final del pie.

### Ejemplos
```
docs(prd): validar los supuestos del MVP
```
```
feat(backend): permitir porcentajes de gas opcionales

El tipo de gas sigue siendo obligatorio, pero el buceador puede
guardar la inmersión sin indicar la mezcla.

Refs: E2, RF-15
```

## Límites
- **No hagas push**, ni `commit --amend`, ni reescribas el historial.
- No uses `--no-verify`. Si un hook falla, explica el error y no fuerces el commit.
- La confirmación vale solo para este commit.
