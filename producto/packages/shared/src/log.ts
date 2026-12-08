/**
 * Cómo se cuenta un error sin sacar los datos que lleva (H-22, H-30). Drizzle
 * envuelve todo fallo de consulta en `DrizzleQueryError`, con los parámetros
 * en el mensaje: `Failed query: … params: <token de sesión, notas, README,
 * análisis, términos de búsqueda>`. De un fallo de consulta queda la
 * sentencia, que es parametrizada, sin parámetros, y la causa con su código.
 * Nunca los valores.
 */
const consultaDe = (error: Error): string | null =>
  'query' in error && typeof error.query === 'string' ? error.query : null

const causaDe = (error: Error): string | null =>
  error.cause instanceof Error
    ? `${error.cause.name}${'code' in error.cause ? ` ${String(error.cause.code)}` : ''}: ${error.cause.message}`
    : null

/**
 * El mensaje que se guarda en `last_error`: el del error tal cual, salvo en un
 * fallo de consulta, que pierde los parámetros.
 */
export function mensajeSinDatos(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  const consulta = consultaDe(error)
  if (consulta === null) return error.message
  const causa = causaDe(error)
  return `Failed query: ${consulta}${causa ? ` · causa: ${causa}` : ''}`
}

/** Lo que va al log de un error inesperado: nombre, mensaje sin datos, causa y las líneas de la pila. */
export function paraElLog(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  const consulta = consultaDe(error)
  const causa = causaDe(error)
  const pila = (error.stack ?? '')
    .split('\n')
    .filter((linea) => linea.trimStart().startsWith('at '))
    .join('\n')
  return `${error.name}: ${consulta === null ? error.message : `Failed query: ${consulta}`}${
    causa ? `\n  causa: ${causa}` : ''
  }\n${pila}`
}
