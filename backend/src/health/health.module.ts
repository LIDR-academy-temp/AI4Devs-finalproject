import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { HealthController } from './health.controller';
import { HEALTH_TIMEOUT_MS, HealthService } from './health.service';

@Module({
  imports: [PrismaModule],
  controllers: [HealthController],
  providers: [HealthService, { provide: HEALTH_TIMEOUT_MS, useValue: 3000 }],
})
export class HealthModule {}
