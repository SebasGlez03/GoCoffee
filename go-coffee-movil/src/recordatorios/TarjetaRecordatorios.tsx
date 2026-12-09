import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Text, View } from 'react-native';
import type { Suscripcion } from '../compartido/tipos';
import { Aviso, Boton, Etiqueta, Tarjeta, estilos } from '../componentes/ui';
import { color } from '../tema';
import {
  activar,
  consultarEstado,
  desactivar,
  probar,
  programar,
  type EstadoRecordatorios,
} from './recordatorios';

/**
 * Encender y apagar los recordatorios. Muestra qué pasa en cada caso:
 * permiso concedido, negado, o aparato sin notificaciones.
 */
export function TarjetaRecordatorios({
  suscripciones,
  completa = false,
}: {
  suscripciones: Suscripcion[];
  completa?: boolean;
}) {
  const [estado, setEstado] = useState<EstadoRecordatorios | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const revisar = useCallback(() => {
    void consultarEstado().then(setEstado);
  }, []);

  // Al volver de Ajustes el permiso pudo cambiar.
  useEffect(() => {
    revisar();
    const escucha = AppState.addEventListener('change', (e) => e === 'active' && revisar());
    return () => escucha.remove();
  }, [revisar]);

  async function encender() {
    setOcupado(true);
    setMensaje(null);
    const nuevo = await activar();
    setEstado(nuevo);
    if (nuevo === 'activos') {
      const n = await programar(suscripciones);
      setMensaje(
        n === 0
          ? 'Listo. Cuando tengas una entrega programada te avisaremos un día antes.'
          : `Listo. Programamos ${n} ${n === 1 ? 'recordatorio' : 'recordatorios'}.`,
      );
    }
    setOcupado(false);
  }

  async function apagar() {
    setOcupado(true);
    setEstado(await desactivar());
    setMensaje('Recordatorios apagados.');
    setOcupado(false);
  }

  async function enviarPrueba() {
    setMensaje((await probar()) ? 'En 10 segundos llegará un recordatorio de prueba.' : 'No se pudo programar la prueba.');
  }

  if (estado === null) return null;

  return (
    <Tarjeta>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: color.tinta, flexShrink: 1 }}>Recordatorios de entrega</Text>
        {estado === 'activos' && <Etiqueta texto="Activos" tono="exito" />}
        {estado === 'apagados' && <Etiqueta texto="Apagados" />}
      </View>

      {estado === 'activos' && (
        <Text style={estilos.subtitulo}>Un día antes de cada entrega, a las 9:00, te avisamos para que puedas saltarla si no vas a estar.</Text>
      )}

      {estado === 'apagados' && (
        <>
          <Text style={estilos.subtitulo}>
            Te avisamos un día antes de cada entrega para que decidas a tiempo si la saltas. Funciona aunque la app esté cerrada.
          </Text>
          <Boton texto="Activar recordatorios" ocupado={ocupado} onPress={() => void encender()} />
        </>
      )}

      {estado === 'negados' && (
        <Aviso
          tono="advertencia"
          texto="No diste permiso para enviarte notificaciones, así que no podremos recordarte tus entregas. Puedes darlo en Ajustes; mientras tanto, revisa tu próxima entrega aquí, en Inicio."
        >
          <Boton texto="Abrir Ajustes" variante="secundario" onPress={() => void Linking.openSettings().catch(() => undefined)} />
        </Aviso>
      )}

      {estado === 'no-disponibles' && (
        <Aviso
          tono="info"
          texto="Este aparato no puede mostrar notificaciones (por ejemplo, un simulador o el navegador). Tu próxima entrega siempre aparece en Inicio y la puedes saltar desde Entregas."
        />
      )}

      {mensaje && <Text style={[estilos.subtitulo, { color: color.exito }]}>{mensaje}</Text>}

      {completa && estado === 'activos' && (
        <View style={{ gap: 10 }}>
          <Boton texto="Enviar un recordatorio de prueba" variante="secundario" onPress={() => void enviarPrueba()} />
          <Boton texto="Apagar recordatorios" variante="secundario" ocupado={ocupado} onPress={() => void apagar()} />
        </View>
      )}
    </Tarjeta>
  );
}
