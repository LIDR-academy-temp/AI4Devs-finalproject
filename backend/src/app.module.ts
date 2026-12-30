import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env';
import { HealthModule } from './health/health.module';

// El fichero .env está en la raíz del repositorio, dos niveles por encima de src/ y de dist/.
const ENV_FILE = join(__dirname, '..', '..', '.env');

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ENV_FILE, validate: validateEnv }),
    HealthModule,
  ],
})
export class AppModule {}
