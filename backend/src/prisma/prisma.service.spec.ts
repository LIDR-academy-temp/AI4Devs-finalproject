import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { PrismaModule } from './prisma.module';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  it('se crea y se cierra sin conectar con la base de datos', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }), PrismaModule],
    }).compile();

    // Prisma devuelve un proxy, así que se comprueban sus métodos y no `instanceof`.
    const service = moduleRef.get(PrismaService);
    expect(typeof service.$queryRaw).toBe('function');
    await expect(moduleRef.close()).resolves.toBeUndefined();
  });
});
