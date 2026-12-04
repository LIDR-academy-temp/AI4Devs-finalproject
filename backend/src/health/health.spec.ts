import { Logger, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../app.module';
import { setupApp } from '../app.setup';
import { PrismaService } from '../prisma/prisma.service';
import { HEALTH_TIMEOUT_MS } from './health.service';

const INTERNAL_ERROR = 'connect ECONNREFUSED postgresql://user:secret@db.internal:5432';

describe('GET /api/health', () => {
  const queryRaw = jest.fn<Promise<unknown>, []>();
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ $queryRaw: queryRaw })
      .overrideProvider(HEALTH_TIMEOUT_MS)
      .useValue(50)
      .compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
  });

  beforeEach(() => {
    queryRaw.mockReset();
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterAll(async () => {
    await app.close();
  });

  it('informa de que todo está disponible', async () => {
    queryRaw.mockResolvedValue([]);

    await request(app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok', database: 'up' });
  });

  it('señala la base de datos cuando falla, sin información interna', async () => {
    queryRaw.mockRejectedValue(new Error(INTERNAL_ERROR));

    const response = await request(app.getHttpServer()).get('/api/health').expect(503);

    expect(response.body).toStrictEqual({ status: 'error', database: 'down' });
    expect(JSON.stringify(response.headers)).not.toMatch(/secret|internal|express/i);
  });

  it('responde en un tiempo acotado si la base de datos no contesta', async () => {
    queryRaw.mockReturnValue(new Promise(() => undefined));

    await request(app.getHttpServer())
      .get('/api/health')
      .timeout(2000)
      .expect(503, { status: 'error', database: 'down' });
  });

  it('se recupera sin reiniciar cuando la base de datos vuelve', async () => {
    queryRaw.mockRejectedValueOnce(new Error(INTERNAL_ERROR)).mockResolvedValue([]);

    await request(app.getHttpServer()).get('/api/health').expect(503);
    await request(app.getHttpServer()).get('/api/health').expect(200);
  });
});
