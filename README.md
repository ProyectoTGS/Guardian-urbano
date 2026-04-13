# Guardian Urbano

Prototipo web full-stack, mobile-first, para validar una plataforma civic-tech de reportes urbanos. Permite crear reportes desde un mapa, consultar una vista publica agregada, seguir reportes de la sesion, revisar indicadores IRZ y operar un panel admin protegido.

> No reemplaza servicios de emergencia. Ante riesgo inmediato, llamar primero al 911, 107, 100 o 103 segun corresponda.

## Stack

- Next.js 15 App Router + TypeScript
- Tailwind CSS + componentes locales estilo shadcn/ui
- Zustand para estado local de reportes y cola offline
- React Hook Form + Zod para validacion
- Leaflet / react-leaflet para mapa
- Prisma Client + SQLite local
- Recharts para graficos simples
- ESLint + Prettier
- Vitest para tests
- Capacitor Android para empaquetar la app como APK que carga una URL publica

## Como correr localmente

Requisitos recomendados:

- Node 20.19+ idealmente
- Python 3 para el bootstrap SQLite local

```bash
npm install
npm run prisma:generate
npm run db:reset
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

Panel admin demo:

- Ruta: `/admin`
- Contrasena demo: `ADMIN DEMO`

## Variables de entorno

Copiar `.env.example` si hace falta recrear el entorno:

```bash
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
CAPACITOR_SERVER_URL="https://guardian-urbano.example.com"
CAPACITOR_APP_ID="com.guardianurbano.app"
CAPACITOR_APP_NAME="Guardian Urbano"
UPLOADS_STORAGE_DIR=""
ADMIN_PASSWORD="ADMIN DEMO"
ADMIN_DEMO_TOKEN="ADMIN DEMO"
```

### Que significa cada una

- `DATABASE_URL`: Prisma sigue usando SQLite. Para deploy publico conviene apuntarlo a un archivo ubicado en un disco persistente del servidor.
- `NEXT_PUBLIC_APP_URL`: URL publica oficial del deploy web. Se usa para metadata y documentacion operativa.
- `CAPACITOR_SERVER_URL`: URL publica que cargara la app Android dentro del WebView. Debe ser HTTPS para un setup final serio.
- `CAPACITOR_APP_ID`: identificador nativo de Android.
- `CAPACITOR_APP_NAME`: nombre visible de la app instalada.
- `UPLOADS_STORAGE_DIR`: directorio persistente para adjuntos. Si se deja vacio, la app usa `public/uploads` dentro del proyecto.
- `ADMIN_PASSWORD`: protege `/admin` con sesion simple por cookie httpOnly.
- `ADMIN_DEMO_TOKEN`: compatibilidad legacy de demo.

## Scripts utiles

```bash
npm run dev
npm run build
npm run lint
npm run test
npm run prisma:generate
npm run prisma:push
npm run db:bootstrap
npm run db:reset
npm run seed
npm run format
npm run deploy:check
npm run deploy:build
npm run cap:doctor
npm run cap:sync
npm run cap:open:android
npm run android:apk:debug
npm run android:apk:release
```

## Arquitectura

- `src/app`: rutas App Router y API routes
- `src/app/api/incidents`: listado publico, creacion de reportes y operaciones admin
- `src/app/api/metrics`: metricas IRZ calculadas desde datos actuales
- `src/app/api/uploads`: subida de adjuntos y lectura de archivos configurables
- `src/lib/catalog.ts`: catalogo editable de categorias y gravedad
- `src/lib/metrics.ts`: formula IRZ centralizada y documentada
- `src/lib/geo.ts`: distancia, zona cercana y privacidad de coordenadas publicas
- `src/lib/validation.ts`: Zod para reportes y updates admin
- `src/lib/admin-auth.ts`: auth simple del admin con password y cookie
- `src/lib/uploads.ts`: persistencia de adjuntos con directorio configurable
- `prisma/schema.prisma`: modelo de datos del prototipo
- `prisma/seed.ts`: zonas, categorias e incidentes demo
- `capacitor.config.ts`: configuracion de Capacitor Android apuntando a una URL publica configurable
- `scripts/deploy-readiness.ts`: chequeo rapido de readiness para deploy y mobile

## Preparacion para deploy publico

Esta app ya puede correr detras de una URL publica, pero hay dos restricciones importantes del prototipo:

1. **SQLite local**
   - Sigue siendo SQLite.
   - Esto funciona bien en un VPS o servicio con disco persistente.
   - No es ideal para serverless puro.

2. **Uploads locales**
   - Los adjuntos se guardan en disco.
   - En deploy publico conviene usar `UPLOADS_STORAGE_DIR` apuntando a un volumen persistente.
   - Si `UPLOADS_STORAGE_DIR` no apunta a `public/uploads`, la app sirve esas imagenes por `GET /api/uploads/[fileName]`.

### Chequeo de readiness

```bash
npm run deploy:check
```

Ese script te marca:

- si falta `NEXT_PUBLIC_APP_URL`
- si falta `CAPACITOR_SERVER_URL`
- si seguis con SQLite en archivo local
- si los uploads siguen en el directorio por defecto
- si la clave admin sigue en modo demo

### Estrategia recomendada de deploy

Para este prototipo, la opcion mas directa es un host Node con disco persistente:

- VPS
- Render con disk
- Railway con volumen persistente
- Docker en un servidor propio

### Ejemplo de variables para deploy

```bash
DATABASE_URL="file:/var/lib/guardian-urbano/prod.db"
NEXT_PUBLIC_APP_URL="https://guardian-urbano.example.com"
CAPACITOR_SERVER_URL="https://guardian-urbano.example.com"
UPLOADS_STORAGE_DIR="/var/lib/guardian-urbano/uploads"
ADMIN_PASSWORD="cambia-esta-clave"
```

### Build de deploy

```bash
npm install
npm run prisma:generate
npm run deploy:check
npm run build
npm run start
```

Si el deploy arranca con base vacia, podes inicializarla con:

```bash
npm run db:bootstrap
npm run seed
```

## Capacitor Android

La integracion Android esta preparada para **cargar la version publica de la app**, no `localhost`.

### 1. Definir URL publica

En `.env` o en el entorno:

```bash
CAPACITOR_SERVER_URL="https://guardian-urbano.example.com"
```

### 2. Sincronizar Capacitor

```bash
npm run cap:sync
```

Esto actualiza la carpeta nativa `android/` con la configuracion actual.

### 3. Abrir Android Studio

```bash
npm run cap:open:android
```

### 4. Generar APK debug

```bash
npm run android:apk:debug
```

Salida esperada:

```txt
android/app/build/outputs/apk/debug/app-debug.apk
```

### 5. Generar APK release

```bash
npm run android:apk:release
```

Salida esperada:

```txt
android/app/build/outputs/apk/release/app-release.apk
```

> Para una release instalable/distribuible de verdad, Android Studio o Gradle te van a pedir firma del build.

## Funcionalidad implementada

- Home mobile-first con CTAs, metricas demo y categorias rapidas
- Mapa publico con filtros, stats y vista protagonista
- Reporte nuevo con flujo guiado, adjuntos locales y feedback visible
- Interstitial para categorias criticas
- Cola local si falla la red
- Mis reportes con timeline y transparencia de privacidad
- Dashboard ciudadano con IRZ, tasas y ranking de zonas/barrios
- Panel admin con acceso por contrasena, sesion por cookie, listado operativo, borrado y edicion completa de reportes
- Deteccion basica de duplicados por categoria, proximidad y tiempo
- Ubicacion publica redondeada o desplazada para incidentes sensibles
- Rate limiting logico en memoria para creacion de reportes
- Moderacion basica de lenguaje ofensivo en cliente y servidor

## Formula IRZ demo

Centralizada en `src/lib/metrics.ts`:

```txt
weighted_sum = suma(gravedad)
rate_per_1000 = weighted_sum / poblacion * 1000
rate_per_km2 = weighted_sum / area_km2
irz = normalizacion 0-100 con 0.6 per capita + 0.4 espacial
```

Es una formula transparente y configurable para demo. No debe usarse como base de decisiones criticas sin validacion estadistica, datos oficiales y revision metodologica.

## Limitaciones del prototipo

- Auth admin usa una contrasena demo configurable y una cookie httpOnly simple; sirve para demo local, no para produccion dura.
- Rate limiting es en memoria; se reinicia con el proceso.
- El almacenamiento de adjuntos es local; no hay antivirus, stripping EXIF ni storage cloud.
- SQLite funciona bien para demo y para un deploy con disco persistente, pero no es la opcion ideal para escalar.
- El mapa usa tiles publicos de OpenStreetMap y requiere red para la cartografia base.
- La cola offline es simple y local, no PWA completa.
- La privacidad de ubicacion es desplazamiento/redondeo demo; produccion requiere reglas legales y de riesgo mas precisas.
- No hay roles, auditoria fuerte, notificaciones, SLA ni integracion municipal real.

## Roadmap hacia produccion

- Migrar de SQLite a Postgres administrado
- Mover adjuntos a storage tipo S3, R2 o Supabase Storage
- Agregar autenticacion real para operadores, roles y auditoria inmutable
- Firmar la app Android con keystore de release y preparar Play Console
- Incorporar pipeline seguro de adjuntos con antivirus y stripping EXIF
- Mejorar la deduplicacion y la moderacion
- Implementar observabilidad, backups y rate limiting persistente
- Validar la metodologia del IRZ con datos oficiales y expertos
