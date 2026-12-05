# ADR-0022: Mantener React Native frente a Kotlin nativo

- **Estado:** Aceptada
- **Fecha:** 2026-11-11
- **Confirma:** [ADR-0001](0001-expo-react-native-typescript.md)

## Contexto

Se planteó dos veces pasar a Kotlin o Java nativos:

- al saber que la app estaba en TypeScript;
- al notar que en un OPPO A98 5G (gama media, Snapdragon 695) la app iba más lenta que en un Galaxy S25.

## Decisión

Seguir con **React Native y Expo**, por estos motivos:

- Lo que se probaba era un **development build**: código sin optimizar enviado por Metro, comprobaciones de depuración y parte nativa sin optimizar. Una **release** suele ir entre 2 y 5 veces más fluida.
- Gran parte de la diferencia es de **hardware**.
- La interfaz, las listas y el mapa ya son nativos; la lógica en release se precompila a bytecode de Hermes.

Antes de optimizar, se medirá con una release en el OPPO. Si algo concreto lo necesita, se escribe un módulo nativo en Kotlin con Expo Modules, sin migrar la app.

## Consecuencias

- Se mantiene un solo código para Android e iOS.
- Pendiente: compilar e instalar una release (`npx expo run:android --variant release`) para medir el rendimiento real.

