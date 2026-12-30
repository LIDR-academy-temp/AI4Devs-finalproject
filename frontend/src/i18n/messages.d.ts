import type en from '../../messages/en.json';

// Con el tipo de los mensajes, pedir un texto que no existe falla al comprobar los tipos.
// Que español e inglés tengan los mismos textos lo comprueba translations.test.ts.
declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof en;
  }
}
