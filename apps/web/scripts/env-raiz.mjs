import { existsSync } from 'node:fs'
import process from 'node:process'
import { URL, fileURLToPath } from 'node:url'

/**
 * `dev` y `start` de la web leen la `.env` de la raíz del monorepo, como el
 * worker y los scripts de la base: Next solo busca las de `apps/web`. Va
 * precargado con `--import` y no con `--env-file`, porque Next pasa los flags
 * de node a sus procesos hijos por `NODE_OPTIONS` y ahí `--env-file` no se
 * admite. Lo que ya está en el entorno gana al fichero.
 */
const ruta = fileURLToPath(new URL('../../../.env', import.meta.url))
if (existsSync(ruta)) process.loadEnvFile(ruta)
