import { useState } from 'react';
import { Text } from 'react-native';
import { aErrorApi } from '../compartido/api/errores';
import { fechaLarga } from '../compartido/formato';
import type { Ciclo, Suscripcion } from '../compartido/tipos';
import { Confirmar } from '../componentes/Confirmar';
import { estilos } from '../componentes/ui';
import { saltarEntrega } from './entregas.servicio';
import { fechaDeCiclo } from './reglasEntrega';

export interface Resultado {
  tono: 'exito' | 'peligro';
  texto: string;
}

/** Saltar una entrega con confirmación previa. */
export function useSaltar(alTerminar: (resultado: Resultado) => void) {
  const [pendiente, setPendiente] = useState<{ suscripcion: Suscripcion; ciclo: Ciclo } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  async function confirmar() {
    if (!pendiente) return;
    setOcupado(true);
    try {
      await saltarEntrega(pendiente.suscripcion.id, pendiente.ciclo.numCiclo);
      alTerminar({ tono: 'exito', texto: `Listo: no enviaremos ni cobraremos la entrega del ${fechaLarga(fechaDeCiclo(pendiente.ciclo))}.` });
    } catch (e) {
      alTerminar({ tono: 'peligro', texto: aErrorApi(e).message });
    } finally {
      setOcupado(false);
      setPendiente(null);
    }
  }

  const dialogo = (
    <Confirmar
      visible={pendiente !== null}
      titulo="¿Saltar esta entrega?"
      textoConfirmar="Sí, saltar entrega"
      ocupado={ocupado}
      onConfirmar={() => void confirmar()}
      onCancelar={() => !ocupado && setPendiente(null)}
    >
      {pendiente && (
        <>
          <Text style={estilos.subtitulo}>
            {pendiente.suscripcion.plan?.nombre ?? 'Tu plan'} · {fechaLarga(fechaDeCiclo(pendiente.ciclo))}
          </Text>
          <Text style={estilos.subtitulo}>No te enviaremos ni te cobraremos esta entrega. Las siguientes llegan normal.</Text>
        </>
      )}
    </Confirmar>
  );

  return { pedir: (suscripcion: Suscripcion, ciclo: Ciclo) => setPendiente({ suscripcion, ciclo }), dialogo };
}
