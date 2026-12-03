import { Test } from '@nestjs/testing';

describe('Arranque sin configuración', () => {
  it('falla nombrando el valor que falta', async () => {
    // Una variable vacía tiene prioridad sobre el fichero .env local.
    process.env['DATABASE_URL'] = '';
    // El módulo se carga después de fijar la variable, porque lee la configuración al cargarse.
    const { AppModule } = jest.requireActual<typeof import('./app.module')>('./app.module');

    await expect(Test.createTestingModule({ imports: [AppModule] }).compile()).rejects.toThrow(
      'falta DATABASE_URL',
    );
  });
});
