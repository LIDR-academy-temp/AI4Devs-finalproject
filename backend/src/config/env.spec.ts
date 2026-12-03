import { validateEnv } from './env';

const DATABASE_URL = 'postgresql://user:secret@127.0.0.1:5432/db';

describe('validateEnv', () => {
  it('acepta la configuración mínima y usa el puerto por defecto', () => {
    expect(validateEnv({ DATABASE_URL })).toMatchObject({ DATABASE_URL, BACKEND_PORT: 3001 });
  });

  it('acepta un puerto propio', () => {
    expect(validateEnv({ DATABASE_URL, BACKEND_PORT: '4000' }).BACKEND_PORT).toBe(4000);
  });

  it.each([undefined, '', '   '])('nombra DATABASE_URL cuando falta (%p)', (value) => {
    expect(() => validateEnv({ DATABASE_URL: value })).toThrow('falta DATABASE_URL');
  });

  it.each(['no-es-una-url', 'http://127.0.0.1:5432/db', 'postgresql:///db'])(
    'rechaza una dirección no válida (%s)',
    (value) => {
      expect(() => validateEnv({ DATABASE_URL: value })).toThrow(/DATABASE_URL no es/);
    },
  );

  it.each(['0', '70000', 'abc', '30.5'])('rechaza el puerto %s', (value) => {
    expect(() => validateEnv({ DATABASE_URL, BACKEND_PORT: value })).toThrow(/BACKEND_PORT/);
  });

  it('no muestra el valor rechazado', () => {
    expect(() => validateEnv({ DATABASE_URL: 'http://user:secret@host/db' })).toThrow(
      expect.objectContaining({ message: expect.not.stringContaining('secret') }),
    );
  });
});
