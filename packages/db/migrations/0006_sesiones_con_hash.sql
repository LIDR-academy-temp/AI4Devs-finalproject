-- Custom SQL migration file, put your code below! --
-- H-18 · Auditoría de seguridad de la Entrega final. Desde esta migración,
-- `sessions.token` guarda el SHA-256 del token de la cookie, no el token
-- (apps/web/src/lib/session.ts). Las filas de antes llevan el token en claro:
-- ya no casan con ninguna cookie, pero seguirían en la tabla, y en los
-- backups, hasta caducar, hasta 30 días.
--
-- Se borran todas. Pérdida de datos declarada: cada cuenta tiene que volver a
-- entrar, una vez. Una sesión no es un dato de nadie.
DELETE FROM "sessions";
