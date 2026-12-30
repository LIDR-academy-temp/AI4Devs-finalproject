/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  setupFiles: ['<rootDir>/test/unit-env.js'],
  testRegex: '[.]spec[.]ts$',
  transform: { '^.+[.]ts$': 'ts-jest' },
};
