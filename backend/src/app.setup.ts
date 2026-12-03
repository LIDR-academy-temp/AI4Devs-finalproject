import type { NestExpressApplication } from '@nestjs/platform-express';
import type { INestApplication } from '@nestjs/common';

/** Ajustes comunes de la aplicación, compartidos por el arranque y las pruebas. */
export function setupApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  // No anunciar la tecnología del servidor en las respuestas.
  (app as NestExpressApplication).disable('x-powered-by');
  app.enableShutdownHooks();
}
