# ADR-0009 · Una instalación por local y cuentas creadas por consola, sin registro público

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
La v1.1 decía que "el dueño se registra" (RF-01) y que el sistema queda en una URL pública (RNF-04). Pero el modelo no tiene la noción de local: `customers`, `sales` y `settings` no pertenecen a ningún usuario. Con registro abierto, **cualquiera que se registrara vería los nombres y teléfonos de todos los clientes**. Las alternativas eran cerrar el registro o agregar multi-tenant (`shop_id` en todas las tablas y consultas), que el PRD deja fuera del MVP.

## Decisión
1. **No hay registro público.** No existe endpoint ni pantalla de registro.
2. Las cuentas se crean, se resetean y se desactivan **desde la consola del servidor**: `server user create <email>` (pide la contraseña sin eco), `server user reset-password <email>`, `server user disable <email>`. En Fly.io se ejecutan con `fly ssh console`.
3. **Una instalación = un local.** Todas las cuentas de una instalación (dueño y empleados) ven los datos de ese local. Cada persona tiene su propia cuenta, para no compartir contraseñas y poder desactivar a alguien que se va.
4. Si el producto se vende a varios locales, el paso siguiente es un ADR nuevo con `shop_id` desde una migración específica.

## Alternativas descartadas
- **Registro abierto con `shop_id` (multi-tenant) desde el inicio:** resuelve el aislamiento, pero obliga a filtrar por local en todas las consultas y a testear la fuga entre locales en cada endpoint. No hace falta para validar en un local.
- **Registro abierto con código de invitación:** sigue exponiendo una superficie de ataque y no aporta nada a un solo local.
- **Una cuenta compartida para todo el local:** más simple, pero obliga a compartir la contraseña y no permite quitarle el acceso a un empleado.

## Consecuencias
- ✅ Nadie de afuera puede crear una cuenta y ver datos de clientes.
- ✅ No hay recuperación de contraseña por email que construir: se resetea por consola.
- ⚠️ Cada local nuevo es una instalación nueva (otra app en Fly y otra base). Para el piloto, que es uno solo, alcanza.
- ⚠️ Pasar a multi-tenant más adelante exige una migración que agregue `shop_id` y cambie `UNIQUE(phone)` por `UNIQUE(shop_id, phone)`.
