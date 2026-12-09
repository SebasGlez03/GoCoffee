# GoCoffee · Equipo 6

Sistema de suscripciones de café en grano y molido. El repositorio tiene cuatro aplicaciones independientes:

| Carpeta | Qué es | Tecnología | Dirección local |
|---|---|---|---|
| `go-coffee/` | **Servicio** (Avance 2): API REST con las reglas del negocio | NestJS + Prisma + PostgreSQL (Supabase) | http://localhost:3000 |
| `go-coffee-frontend/` | **Portal del cliente** (Avance 3) | React + Vite + TypeScript | http://localhost:5173 |
| `go-coffee-admin/` | **Panel administrativo** (Avance 4) | Angular 22 | http://localhost:5174 |
| `go-coffee-movil/` | **App móvil del cliente** (Avance 5) | React Native + Expo | En el teléfono, con Expo Go o el APK |

El portal, el panel y la app no tocan la base de datos: le piden todo al mismo servicio por HTTP.

---

## Requisitos

- **Node.js 20 o más reciente** (`node -v`)
- **PostgreSQL**: puede ser local o la base de Supabase del equipo (pide el `DATABASE_URL` al equipo)

---

## 1. Levantar el servicio (terminal 1)

```bash
cd go-coffee
npm install
```

Copia `.env.example` como `.env` y llena los valores:

```env
DATABASE_URL="postgresql://postgres:TU_PASSWORD@localhost:5432/go_coffee"
JWT_SECRET="un-secreto-largo-cualquiera"
FRONTEND_URL="http://localhost:5173,http://localhost:5174"
```

> `FRONTEND_URL` lista los orígenes que el servicio acepta (CORS), separados por coma: el portal (5173) y el panel (5174).

> `JWT_SECRET` es obligatorio: si falta, el servicio no arranca (ya no existe un secreto por defecto).

Prepara la base y los datos de ejemplo:

```bash
npx prisma generate            # genera el cliente de Prisma
npx prisma migrate deploy      # aplica las migraciones pendientes. Nunca "migrate reset" en la de Supabase
npx tsx src/datos/seed.ts      # crea admin@, operador@ y cliente@go-coffee.com (contraseña 123456)
npm run seed:planes            # crea los planes del catálogo (conserva los que ya existan)
```

Arranca el servicio:

```bash
npm run start:dev
```

- API: http://localhost:3000
- Documentación interactiva (Swagger): http://localhost:3000/docs
- En la terminal se ve cada petición con su código y su tiempo, por ejemplo `GET /planes 200 - 4.1 ms`.

## 2. Levantar el portal (terminal 2)

```bash
cd go-coffee-frontend
npm install
npm run dev
```

Abre http://localhost:5173.

### Cómo apuntar el portal al servicio

La dirección del servicio **no está escrita en el código**. Se configura en un solo lugar:

1. Copia `go-coffee-frontend/.env.example` como `go-coffee-frontend/.env`.
2. Cambia la variable:

```env
VITE_API_URL=http://localhost:3000
```

3. Reinicia `npm run dev` (Vite solo lee `.env` al arrancar).

Si falta `VITE_API_URL`, el portal no arranca y explica en la consola qué variable falta. Si cambias el puerto o el dominio del portal, agrega ese origen en `FRONTEND_URL` del `.env` del servicio (CORS).

## 3. Levantar el panel administrativo (terminal 3)

```bash
cd go-coffee-admin
npm install
npm start
```

Abre http://localhost:5174 (el puerto está fijo en `angular.json`).

### Cómo apuntar el panel al servicio

Se configura en `go-coffee-admin/src/environments/`:

- `environment.development.ts` → lo usa `npm start`: `apiUrl: 'http://localhost:3000'`
- `environment.ts` → lo usa `npm run build`: `apiUrl: 'http://localhost:3000'`

Cambia `apiUrl` y reinicia `npm start`. Más detalle en [`go-coffee-admin/README.md`](go-coffee-admin/README.md).

## 4. App móvil (teléfono)

```bash
cd go-coffee-movil
npm install
copy .env.example .env      # y escribe la IP de tu computadora en EXPO_PUBLIC_API_URL
npx expo start              # escanea el QR con Expo Go (iPhone o Android)
```

En el teléfono `localhost` no sirve: usa la IP de la computadora que corre el servicio (`ipconfig`), con ambos en la misma red Wi-Fi. Cómo generar el APK instalable y cómo funcionan los recordatorios: [`go-coffee-movil/README.md`](go-coffee-movil/README.md).

---

## Usuarios de prueba

| Rol | Correo | Contraseña | Dónde entra |
|---|---|---|---|
| Cliente | cliente@go-coffee.com | 123456 | Portal |
| Administrador | admin@go-coffee.com | 123456 | Panel (todo) |
| Operador | operador@go-coffee.com | 123456 | Panel (tablero, suscripciones, entregas y armado) |

Cualquier persona puede crear su cuenta en el portal (`/registrar`); siempre se crea como **cliente**.

## Recorrido sugerido (para probar o grabar el video)

1. `/planes` → elegir un plan → **Iniciar sesión para suscribirme** (te regresa al plan después de entrar).
2. Llenar la dirección y el día → **Confirmar suscripción**.
3. **Mis suscripciones** → **Administrar**: pausar/reanudar, cambiar día, saltar una entrega, pedir cambio de plan, cancelar.
4. **Entregas**: próximas e historial. **Cobros**: método de pago e historial.
5. En el panel (http://localhost:5174) como administrador: crear un plan y verlo en `/planes` del portal; registrar un cobro *Fallido* en **Cobros** y ver que la suscripción del cliente queda *Suspendida*; aprobar un cambio de plan.
6. En el panel como operador: **Entregas y armado** → marcar una entrega como *Enviada* y verla así en **Entregas** del portal.
7. Apagar el servicio (Ctrl+C en la terminal 1) y recargar el portal: aparece **"No hay conexión con GoCoffee"** con botón para reintentar.
8. Sesión vencida: en DevTools → Application → Local Storage, cambia `gocoffee.token` por cualquier texto y navega: el portal cierra la sesión y avisa.

## Pruebas

```bash
cd go-coffee && npm test            # pruebas unitarias del servicio
cd go-coffee && npm run test:dominio   # escenarios del dominio (Avance 1)
cd go-coffee-frontend && npm run lint && npm run build
cd go-coffee-admin && npm run build
```

## Problemas comunes

| Síntoma | Solución |
|---|---|
| `Falta la variable JWT_SECRET` | Crea `go-coffee/.env` a partir de `.env.example`. |
| El portal dice "No hay conexión con GoCoffee" | El servicio no está corriendo o `VITE_API_URL` apunta a otra dirección. |
| Error de CORS en la consola | Agrega la dirección del portal o del panel a `FRONTEND_URL` en `go-coffee/.env` y reinicia el servicio. |
| El panel dice "Sin conexión con el servicio" | El servicio no está corriendo o `apiUrl` en `go-coffee-admin/src/environments/` apunta a otra dirección. |
| Cuenta de cliente rechazada en el panel | Es lo esperado: el panel es solo para administrador y operador. |
| `Can't reach database server` | Revisa que PostgreSQL esté encendido y el `DATABASE_URL`. |

Más detalle: [`go-coffee/README.md`](go-coffee/README.md) (endpoints, códigos de respuesta y formato de error) [`go-coffee-frontend/README.md`](go-coffee-frontend/README.md) (estructura del portal) y [`go-coffee-admin/README.md`](go-coffee-admin/README.md) (pantallas y roles del panel).
