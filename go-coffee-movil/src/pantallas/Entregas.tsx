import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NOMBRE_ESTADO_COBRO, NOMBRE_ESTADO_ENTREGA, TONO_COBRO, TONO_ENTREGA, fechaLarga } from '../compartido/formato';
import type { Ciclo, Suscripcion } from '../compartido/tipos';
import { Aviso, Boton, Etiqueta, Tarjeta, Titulo, Vacio, estilos } from '../componentes/ui';
import { esFutura, fechaDeCiclo, puedeSaltar } from '../entregas/reglasEntrega';
import { useSaltar, type Resultado } from '../entregas/useSaltar';
import type { DatosRecordatorio } from '../recordatorios/recordatorios';
import { color } from '../tema';

interface Fila {
  suscripcion: Suscripcion;
  ciclo: Ciclo;
}

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

function Renglon({ fila, resaltar, onSaltar }: { fila: Fila; resaltar: boolean; onSaltar?: () => void }) {
  const { suscripcion, ciclo } = fila;
  const estado = ciclo.entrega!.estadoEntrega;
  return (
    <Tarjeta estilo={resaltar ? local.resaltada : undefined}>
      <Text style={local.fecha}>{capitalizar(fechaLarga(fechaDeCiclo(ciclo)))}</Text>
      <Text style={estilos.subtitulo}>
        {suscripcion.plan?.nombre ?? 'Plan'} · ciclo {ciclo.numCiclo}
      </Text>
      <View style={local.etiquetas}>
        <Etiqueta texto={NOMBRE_ESTADO_ENTREGA[estado]} tono={TONO_ENTREGA[estado]} />
        {ciclo.cobro && <Etiqueta texto={`Cobro ${NOMBRE_ESTADO_COBRO[ciclo.cobro.estado].toLowerCase()}`} tono={TONO_COBRO[ciclo.cobro.estado]} />}
      </View>
      {onSaltar && <Boton texto="Saltar esta entrega" variante="secundario" onPress={onSaltar} />}
    </Tarjeta>
  );
}

export function Entregas({
  suscripciones,
  cargando,
  recargar,
  resaltada,
}: {
  suscripciones: Suscripcion[];
  cargando: boolean;
  recargar: () => Promise<void>;
  resaltada: DatosRecordatorio | null;
}) {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const saltar = useSaltar((r) => {
    setResultado(r);
    void recargar();
  });

  const { proximas, historial } = useMemo(() => {
    const filas = suscripciones.flatMap((s) => s.ciclos.filter((c) => c.entrega).map((c) => ({ suscripcion: s, ciclo: c })));
    const porFecha = (a: Fila, b: Fila) => fechaDeCiclo(a.ciclo).localeCompare(fechaDeCiclo(b.ciclo));
    return {
      proximas: filas.filter((f) => esFutura(fechaDeCiclo(f.ciclo)) && f.ciclo.entrega!.estadoEntrega !== 'ENTREGADA').sort(porFecha),
      historial: filas
        .filter((f) => !esFutura(fechaDeCiclo(f.ciclo)) || f.ciclo.entrega!.estadoEntrega === 'ENTREGADA')
        .sort((a, b) => porFecha(b, a))
        .slice(0, 6),
    };
  }, [suscripciones]);

  return (
    <ScrollView
      contentContainerStyle={local.contenido}
      refreshControl={<RefreshControl refreshing={cargando} onRefresh={() => void recargar()} tintColor={color.cafe} />}
    >
      <Titulo>Entregas</Titulo>
      {resaltada && (
        <Aviso tono="info" texto="Esta es la entrega de tu recordatorio. Si no vas a estar, puedes saltarla aquí." />
      )}
      {resultado && <Aviso tono={resultado.tono} texto={resultado.texto} />}

      <Text style={local.seccion}>Próximas</Text>
      {proximas.length === 0 ? (
        <Tarjeta>
          <Vacio titulo="No hay entregas próximas" texto="Cuando tu suscripción esté activa, aquí verás las siguientes entregas." />
        </Tarjeta>
      ) : (
        proximas.map((f) => (
          <Renglon
            key={`${f.suscripcion.id}-${f.ciclo.numCiclo}`}
            fila={f}
            resaltar={resaltada?.idSuscripcion === f.suscripcion.id && resaltada.numCiclo === f.ciclo.numCiclo}
            onSaltar={puedeSaltar(f.suscripcion, f.ciclo) ? () => saltar.pedir(f.suscripcion, f.ciclo) : undefined}
          />
        ))
      )}

      {historial.length > 0 && (
        <>
          <Text style={local.seccion}>Anteriores</Text>
          {historial.map((f) => (
            <Renglon key={`h-${f.suscripcion.id}-${f.ciclo.numCiclo}`} fila={f} resaltar={false} />
          ))}
        </>
      )}
      {saltar.dialogo}
    </ScrollView>
  );
}

const local = StyleSheet.create({
  contenido: { padding: 18, gap: 12, paddingBottom: 28 },
  seccion: { fontSize: 13, fontWeight: '800', color: color.suave, letterSpacing: 1.1, marginTop: 6, textTransform: 'uppercase' },
  fecha: { fontSize: 18, fontWeight: '700', color: color.tinta },
  etiquetas: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  resaltada: { borderColor: color.cafe, borderWidth: 2 },
});
