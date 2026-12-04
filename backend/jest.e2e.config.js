/** Pruebas de extremo a extremo: necesitan la base de datos local arrancada y el fichero .env. */
/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testRegex: '[.]e2e-spec[.]ts$',
  transform: { '^.+[.]ts$': 'ts-jest' },
};
