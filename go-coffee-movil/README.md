# GoCoffee · App móvil del cliente

Aplicación para el teléfono del suscriptor (Avance 5), hecha con **React Native + Expo** (SDK 58). Consume el mismo servicio del Avance 2 (`go-coffee/`); no tiene servicio ni base de datos propios.

## Qué hace

- **Inicio:** la próxima entrega en grande (cuándo llega, plan, molienda y estado), con el botón **Saltar esta entrega** al alcance del pulgar. También permite pausar o reanudar la suscripción.
- **Entregas:** las próximas entregas, cada una con su botón para saltarla, y las anteriores.
- **Recordatorios de entrega** (la capacidad del teléfono): un día antes de cada entrega, a las 9:00, el teléfono avisa aunque la app esté cerrada. Al tocar el aviso se abre esa entrega para saltarla si el cliente no va a estar.
- **Cuenta:** activar, probar o apagar los recordatorios y cerrar sesión.

Suscribirse, cambiar de plan, de día o de dirección se hace en el portal. La app es para el uso diario, no una copia del portal.

## Qué se reutiliza del portal (sin cambios)

| Archivo | Qué es |
|---|---|
| `src/compartido/tipos.ts` | Tipos importados del contrato del servicio (`@contrato`) |
| `src/compartido/api/errores.ts` | Traducción de errores del servicio a mensajes |
| `src/compartido/formato.ts` | Fechas, nombres de estados y moliendas |
| `src/suscripciones/suscripciones.servicio.ts`, `src/entregas/entregas.servicio.ts`, `src/sesion/sesion.servicio.ts` | Llamadas al servicio |
| `src/entregas/reglasEntrega.ts`, `src/suscripciones/reglasSuscripcion.ts` | Reglas de la interfaz (cuándo se puede saltar, próxima entrega) |

Solo cambian dos archivos: `src/compartido/api/cliente.ts`, que lee la dirección de `EXPO_PUBLIC_API_URL`, y `src/compartido/api/token.ts`, que guarda la sesión cifrada con `expo-secure-store`. Las pantallas sí son nuevas.

## Configurar la dirección del servicio

En el teléfono, `localhost` es el propio teléfono. Hay que usar la **IP de la computadora** que corre el servicio, con los dos aparatos en la misma red Wi-Fi.

1. En la computadora, ejecuta `ipconfig` (Windows) y copia la "Dirección IPv4" (por ejemplo, `192.168.1.50`).
2. Copia `.env.example` como `.env` y escribe esa IP:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.50:3000
```

3. Antes de abrir la app, comprueba desde el navegador del teléfono que abre `http://192.168.1.50:3000/planes`. Si no abre, permite Node.js en el Firewall de Windows para redes privadas.

Si falta `EXPO_PUBLIC_API_URL`, la app no arranca y explica qué falta. La dirección en uso aparece abajo en la pantalla de inicio de sesión y en **Cuenta**.

## Correr la app en el teléfono (iPhone o Android) con Expo Go

1. Instala **Expo Go** desde la App Store o Google Play.
2. Con el servicio corriendo (`cd go-coffee && npm run start:dev`):

```bash
cd go-coffee-movil
npm install
npx expo start
```

3. Escanea el código QR de la terminal: en iPhone con la **Cámara** y en Android desde **Expo Go**.
4. Entra con una cuenta de **cliente** (por ejemplo `cliente@go-coffee.com` / `123456`). Las cuentas de administrador y operador se rechazan: usan el panel.

## Generar el APK instalable (Android)

El APK se genera en la nube con EAS (gratis, solo pide una cuenta de Expo):

1. Edita `eas.json` y escribe en `build.preview.env.EXPO_PUBLIC_API_URL` la dirección del servicio que usará el APK. Se fija al generarlo, porque `.env` no se sube.
2. Ejecuta:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

3. Cuando pregunte si genera una llave nueva (*Generate a new Android Keystore?*), responde que sí. EAS guarda la llave en la cuenta del equipo, **no en el repositorio**.
4. Al terminar, EAS da un enlace y un código QR para descargar el `.apk`. Ábrelo en el teléfono Android y acepta instalar apps de origen desconocido.

Para correrla en iPhone se usa Expo Go: instalar una app propia en iPhone requiere una cuenta de Apple Developer.

## Recordatorios: permisos y fallas

- **Permiso:** está declarado en `app.json`, con el plugin `expo-notifications` y `POST_NOTIFICATIONS` para Android 13 o más reciente. Se pide cuando el cliente toca **Activar recordatorios**, no al abrir la app.
- **Si el cliente lo niega:** la tarjeta lo dice, ofrece **Abrir Ajustes** y le recuerda que la próxima entrega siempre está en Inicio.
- **Si el aparato no tiene notificaciones** (simulador o navegador): lo avisa y la app sigue funcionando.
- **Fallas:** todas las llamadas están protegidas. Si algo falla, la app no se cae; solo no programa el aviso.
- **Se reprograman cada vez que se cargan las entregas.** Así, al saltar una entrega o pausar, su aviso desaparece.
- **Para probar sin esperar un día:** en **Cuenta**, **Enviar un recordatorio de prueba** llega en 10 segundos.

## Archivos que nunca se suben

`.env`, llaves y certificados (`*.jks`, `*.keystore`, `*.p12`, `*.key`, `credentials.json`) están en `.gitignore`.
