export interface AppEnv {
  DATABASE_URL: string;
  BACKEND_PORT: number;
}

const DEFAULT_PORT = 3001;
const DATABASE_PROTOCOLS = ['postgres:', 'postgresql:'];

/**
 * Comprueba la configuración al arrancar. Los mensajes nombran el valor que falla,
 * pero no lo muestran: puede contener credenciales.
 */
export function validateEnv(raw: Record<string, unknown>): Record<string, unknown> & AppEnv {
  const errors: string[] = [];

  const databaseUrl = readText(raw['DATABASE_URL']);
  if (!databaseUrl) {
    errors.push('falta DATABASE_URL');
  } else if (!isDatabaseUrl(databaseUrl)) {
    errors.push('DATABASE_URL no es una dirección de PostgreSQL válida');
  }

  const portText = readText(raw['BACKEND_PORT']);
  const port = portText ? Number(portText) : DEFAULT_PORT;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('BACKEND_PORT debe ser un número de puerto entre 1 y 65535');
  }

  if (errors.length > 0) {
    throw new Error(`Configuración no válida: ${errors.join('; ')}`);
  }

  return { ...raw, DATABASE_URL: databaseUrl, BACKEND_PORT: port };
}

function readText(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function isDatabaseUrl(value: string): boolean {
  if (!URL.canParse(value)) {
    return false;
  }
  const url = new URL(value);
  return DATABASE_PROTOCOLS.includes(url.protocol) && url.hostname !== '';
}
