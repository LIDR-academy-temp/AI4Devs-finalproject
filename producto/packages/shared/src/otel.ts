/**
 * La API de OpenTelemetry para quien crea spans y no depende de ella. El
 * worker la toma de aquí y no de `@opentelemetry/api` directamente: drizzle-orm
 * declara esa API como peer opcional, y con ella en las dependencias del
 * worker pnpm le daba otra copia de drizzle-orm, cuyos tipos no casan con los
 * de `@rgm/db`. Sin proveedor registrado (`@rgm/shared/trazas`), no hace nada.
 */
export { SpanStatusCode, trace } from '@opentelemetry/api'
