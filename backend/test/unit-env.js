// Las pruebas unitarias no usan la base de datos: se fija una dirección que no responde.
process.env.DATABASE_URL = 'postgresql://test:test@127.0.0.1:1/test';
