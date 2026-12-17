-- Se ejecuta automáticamente solo la primera vez que el volumen de Postgres
-- se crea vacío (convención de docker-entrypoint-initdb.d de la imagen
-- oficial). Crea la base separada que usa `npm run test:integration` para no
-- correr nunca contra los datos de desarrollo/seed.
CREATE DATABASE agendaya_test;
