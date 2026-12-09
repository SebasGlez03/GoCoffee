import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { NOMBRE_MOLIENDA, fechaLarga } from '../compartido/formato';
import type { Suscripcion } from '../compartido/tipos';
import { esFutura, fechaDeCiclo, puedeSaltar } from '../entregas/reglasEntrega';

/*
 * Recordatorios de entrega: la capacidad del teléfono que usa la app.
 * Un día antes de cada entrega, a las 9:00, el teléfono avisa aunque la app
 * esté cerrada, para que el cliente decida a tiempo si la salta.
 * Son notificaciones locales: las programa el propio teléfono, no hace falta
 * un servidor de notificaciones.
 */

export type EstadoRecordatorios =
  | 'activos' // con permiso y encendidos
  | 'apagados' // el cliente no los ha encendido
  | 'negados' // el cliente negó el permiso
  | 'no-disponibles'; // el aparato no puede mostrar notificaciones (simulador, navegador)

export interface DatosRecordatorio {
  idSuscripcion: number;
  numCiclo: number;
}

const CLAVE_PREFERENCIA = 'gocoffee.recordatorios';
const CANAL = 'entregas';
const HORA_AVISO = 9;
const MAXIMO_PROGRAMADOS = 30; // iOS admite hasta 64 notificaciones pendientes por app

/** Cómo se muestra un recordatorio si llega con la app abierta. */
export function configurarPresentacion() {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Sin soporte de notificaciones: la app sigue funcionando sin recordatorios.
  }
}

async function disponibles(): Promise<boolean> {
  if (Platform.OS === 'web' || !Device.isDevice) return false;
  try {
    await Notifications.getPermissionsAsync();
    return true;
  } catch {
    return false;
  }
}

async function preferencia(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(CLAVE_PREFERENCIA)) === 'si';
  } catch {
    return false;
  }
}

async function guardarPreferencia(encendidos: boolean) {
  try {
    await SecureStore.setItemAsync(CLAVE_PREFERENCIA, encendidos ? 'si' : 'no');
  } catch {
    // Si no se puede guardar, el cliente tendrá que encenderlos de nuevo al abrir la app.
  }
}

/** Estado actual, sin pedirle nada al usuario. */
export async function consultarEstado(): Promise<EstadoRecordatorios> {
  if (!(await disponibles())) return 'no-disponibles';
  try {
    const permiso = await Notifications.getPermissionsAsync();
    if (permiso.status === 'denied') return 'negados';
    if (permiso.status !== 'granted') return 'apagados';
    return (await preferencia()) ? 'activos' : 'apagados';
  } catch {
    return 'no-disponibles';
  }
}

/**
 * Enciende los recordatorios. El permiso se pide aquí, cuando el cliente toca
 * "Activar recordatorios", y no al abrir la app.
 */
export async function activar(): Promise<EstadoRecordatorios> {
  if (!(await disponibles())) return 'no-disponibles';
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Recordatorios de entrega',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    let permiso = await Notifications.getPermissionsAsync();
    if (permiso.status !== 'granted' && permiso.canAskAgain) {
      permiso = await Notifications.requestPermissionsAsync();
    }
    if (permiso.status !== 'granted') return 'negados';
    await guardarPreferencia(true);
    return 'activos';
  } catch {
    return 'no-disponibles';
  }
}

export async function desactivar(): Promise<EstadoRecordatorios> {
  await guardarPreferencia(false);
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Nada que cancelar.
  }
  return consultarEstado();
}

/** 9:00 de la mañana del día anterior a la entrega, en la hora del teléfono. */
function momentoDelAviso(fechaEntrega: string): Date {
  const [anio, mes, dia] = fechaEntrega.slice(0, 10).split('-').map(Number);
  return new Date(anio, mes - 1, dia - 1, HORA_AVISO, 0, 0);
}

/**
 * Vuelve a programar los recordatorios con las entregas que el servicio
 * reporta. Se llama cada vez que se cargan las suscripciones, así una entrega
 * saltada o una pausa quitan su aviso. Regresa cuántos quedaron programados.
 */
export async function programar(suscripciones: Suscripcion[]): Promise<number> {
  if ((await consultarEstado()) !== 'activos') return 0;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const ahora = Date.now();
    const pendientes = suscripciones
      .filter((s) => s.estadoSuscripcion === 'ACTIVA')
      .flatMap((s) =>
        s.ciclos
          .filter((c) => c.entrega?.estadoEntrega === 'PROGRAMADA' && esFutura(fechaDeCiclo(c)))
          .map((c) => ({ suscripcion: s, ciclo: c, cuando: momentoDelAviso(fechaDeCiclo(c)) })),
      )
      .filter((p) => p.cuando.getTime() > ahora)
      .sort((a, b) => a.cuando.getTime() - b.cuando.getTime())
      .slice(0, MAXIMO_PROGRAMADOS);

    for (const { suscripcion, ciclo, cuando } of pendientes) {
      const datos: DatosRecordatorio = { idSuscripcion: suscripcion.id, numCiclo: ciclo.numCiclo };
      const plan = suscripcion.plan?.nombre ?? 'Tu plan';
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Mañana llega tu café ☕',
          body: puedeSaltar(suscripcion, ciclo)
            ? `${plan} · molienda ${NOMBRE_MOLIENDA[suscripcion.tipoMolienda].toLowerCase()}. ¿No vas a estar? Sáltala desde la app.`
            : `${plan} · molienda ${NOMBRE_MOLIENDA[suscripcion.tipoMolienda].toLowerCase()}, ${fechaLarga(fechaDeCiclo(ciclo))}.`,
          data: { ...datos },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL },
      });
    }
    return pendientes.length;
  } catch {
    return 0;
  }
}

/** Recordatorio de prueba en 10 segundos, para comprobar que llegan. */
export async function probar(): Promise<boolean> {
  if ((await consultarEstado()) !== 'activos') return false;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Así te avisaremos ☕',
        body: 'Un día antes de cada entrega recibirás un recordatorio como este.',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, channelId: CANAL },
    });
    return true;
  } catch {
    return false;
  }
}

/** Avisa a la app cuando el cliente toca un recordatorio. */
export function alTocarRecordatorio(manejador: (datos: DatosRecordatorio | null) => void): () => void {
  try {
    const leer = (respuesta: Notifications.NotificationResponse | null) => {
      if (!respuesta) return;
      const datos = respuesta.notification.request.content.data as Partial<DatosRecordatorio> | undefined;
      manejador(
        typeof datos?.idSuscripcion === 'number' && typeof datos.numCiclo === 'number'
          ? { idSuscripcion: datos.idSuscripcion, numCiclo: datos.numCiclo }
          : null,
      );
    };
    void Notifications.getLastNotificationResponseAsync().then(leer).catch(() => undefined);
    const suscripcion = Notifications.addNotificationResponseReceivedListener(leer);
    return () => suscripcion.remove();
  } catch {
    return () => undefined;
  }
}
