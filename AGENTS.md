# Guardián Urbano - Agent Notes

## Visión del Producto
Guardián Urbano es un prototipo civic-tech para reportar incidentes urbanos desde un mapa, con seguimiento ciudadano, métricas agregadas por zona y un panel operativo municipal. No reemplaza servicios de emergencia ni promete seguridad en tiempo real.

## Reglas de Diseño
- Mobile-first, claro, sobrio y confiable.
- Modo oscuro como base; modo claro opcional si se mantiene legible.
- El mapa es protagonista, con tarjetas limpias, badges de estado/severidad y copy institucional cercano.
- No mostrar coordenadas exactas de incidentes sensibles en vistas públicas.
- No usar lenguaje de "anonimato absoluto"; usar identidad seudónima/local para el prototipo.
- Para categorías críticas, pedir llamar primero a emergencias y permitir continuar el reporte después.

## Convenciones del Repo
- Next.js App Router con TypeScript.
- Componentes UI en `src/components/ui`, componentes de dominio en `src/components`.
- Lógica de producto y métricas en `src/lib`.
- API routes en `src/app/api`.
- Prisma + SQLite para persistencia local.
- Seed demo en `prisma/seed.ts`.
- Tests mínimos en `tests`.

## Comandos Útiles
- `npm install`
- `npm run prisma:generate`
- `npm run db:reset`
- `npm run db:bootstrap`
- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run test`
- `npm run seed`

## Datos y Seguridad del Prototipo
- Password admin demo por defecto: `ADMIN DEMO` desde `ADMIN_PASSWORD` (con fallback legacy a `ADMIN_DEMO_TOKEN`).
- La fórmula IRZ vive en `src/lib/metrics.ts` y es configurable.
- El rate limiting es lógico y en memoria, suficiente para demo local.
- Los adjuntos se simulan a nivel de metadata; no se debe tratar como sanitización real de producción.
- `db:reset` usa `scripts/bootstrap-sqlite.py` para crear SQLite de forma robusta en este entorno; `prisma:push` queda disponible si el schema engine local funciona.
