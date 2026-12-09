# GoCoffee · Panel administrativo

Aplicación del personal de GoCoffee (Avance 4), hecha en **Angular 22**. No toca la base de datos: consume el mismo servicio del Avance 2 (`go-coffee/`) que usa el portal del cliente.

## Levantar el panel

1. Arranca primero el servicio (`go-coffee/`, ver el README de la raíz). Debe responder en http://localhost:3000.
2. En otra terminal:

```bash
cd go-coffee-admin
npm install
npm start
```

3. Abre **http://localhost:5174**. El puerto está fijo en `angular.json` (`serve.options.port`), así que no choca con el portal (5173).

## Apuntar el panel al servicio

La dirección del servicio se configura en los archivos de `src/environments/`:

| Archivo | Lo usa | Valor por defecto |
|---|---|---|
| `src/environments/environment.development.ts` | `npm start` (`ng serve`) | `apiUrl: 'http://localhost:3000'` |
| `src/environments/environment.ts` | `npm run build` (`ng build`) | `apiUrl: 'http://localhost:3000'` |

Para usar otro servicio, cambia `apiUrl` y vuelve a ejecutar `npm start`. Si `apiUrl` queda vacío, el panel no arranca y la consola del navegador explica qué falta; no usa ningún valor oculto.

El servicio solo acepta peticiones de los orígenes que tiene permitidos. En `go-coffee/.env` debe estar la dirección del panel:

```env
FRONTEND_URL="http://localhost:5173,http://localhost:5174"
```

## Usuarios

| Rol | Correo | Contraseña | Qué ve |
|---|---|---|---|
| Administrador | admin@go-coffee.com | 123456 | Tablero, Planes, Suscripciones, Entregas y armado, Cobros y Cambios de plan |
| Operador | operador@go-coffee.com | 123456 | Tablero, Suscripciones y Entregas y armado |
| Cliente | cliente@go-coffee.com | 123456 | No entra al panel; usa el portal |

Los tres se crean con el seed del servicio (`cd go-coffee && npx tsx src/datos/seed.ts`). Si ya existen, el seed no los duplica.

## Pantallas

| Ruta | Pantalla | Roles |
|---|---|---|
| `/entrar` | Inicio de sesión | Público |
| `/tablero` | Indicadores del negocio | Administrador, Operador |
| `/planes`, `/planes/nuevo`, `/planes/:id`, `/planes/:id/editar` | Catálogo de planes | Administrador |
| `/suscripciones`, `/suscripciones/:id` | Consulta de suscripciones | Administrador, Operador |
| `/entregas` | Entregas, reporte de armado y generación | Administrador, Operador |
| `/cobros` | Registro de cobros | Administrador |
| `/cambios-plan` | Aprobación de cambios de plan | Administrador |

## Comandos

```bash
npm start        # servidor de desarrollo en http://localhost:5174
npm run build    # compilación de producción en dist/go-coffee-admin
```

## Estructura

```
src/app/
├── nucleo/         conexión con el servicio, interceptores, errores, tipos y formatos
├── sesion/         sesión, permisos por rol, guardias e inicio de sesión
├── disposicion/    menú lateral filtrado por rol
├── compartido/     cargando, vacío, error, aviso, confirmación, paginador, 404
├── tablero/  planes/  suscripciones/  entregas/  cobros/  cambios-plan/
```

Los tipos de datos se importan del contrato del servicio (`go-coffee/src/contrato/contrato.ts`, alias `@contrato` en `tsconfig.json`).
