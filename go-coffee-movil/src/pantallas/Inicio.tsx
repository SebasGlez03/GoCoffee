import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { aErrorApi } from '../compartido/api/errores';
import {
  NOMBRE_DIA,
  NOMBRE_ESTADO_ENTREGA,
  NOMBRE_ESTADO_SUSCRIPCION,
  NOMBRE_MOLIENDA,
  TONO_ENTREGA,
  TONO_SUSCRIPCION,
  fechaLarga,
} from '../compartido/formato';
import type { Suscripcion } from '../compartido/tipos';
import { Confirmar } from '../componentes/Confirmar';
import { Aviso, Boton, Etiqueta, Tarjeta, Titulo, Vacio, estilos } from '../componentes/ui';
import { esFutura, fechaDeCiclo, puedeSaltar } from '../entregas/reglasEntrega';
import { useSaltar, type Resultado } from '../entregas/useSaltar';
import { TarjetaRecordatorios } from '../recordatorios/TarjetaRecordatorios';
import { pausarSuscripcion, reanudarSuscripcion } from '../suscripciones/suscripciones.servicio';
import { color } from '../tema';

const DIA_MS = 86_400_000;

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

function enCuantosDias(iso: string) {
  const hoy = new Date();
  const inicioHoy = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const dias = Math.round((Date.parse(iso.slice(0, 10)) - inicioHoy) / DIA_MS);
  return dias <= 0 ? 'Hoy' : dias === 1 ? 'Mañana' : `En ${dias} días`;
}

export function Inicio({
  suscripciones,
  cargando,
  recargar,
  correo,
}: {
  suscripciones: Suscripcion[];
  cargando: boolean;
  recargar: () => Promise<void>;
  correo: string;
}) {
  const vigentes = useMemo(() => suscripciones.filter((s) => s.estadoSuscripcion !== 'CANCELADA'), [suscripciones]);
  const [elegida, setElegida] = useState<number | null>(null);
  const actual = vigentes.find((s) => s.id === elegida) ?? vigentes[0];
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [pausando, setPausando] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const terminar = (r: Resultado) => {
    setResultado(r);
    void recargar();
  };
  const saltar = useSaltar(terminar);

  const proximo = actual?.ciclos
    .filter((c) => ['PROGRAMADA', 'ARMADA', 'ENVIADA'].includes(c.entrega?.estadoEntrega ?? '') && esFutura(fechaDeCiclo(c)))
    .sort((a, b) => fechaDeCiclo(a).localeCompare(fechaDeCiclo(b)))[0];

  async function cambiarPausa(pausar: boolean) {
    if (!actual) return;
    setOcupado(true);
    try {
      await (pausar ? pausarSuscripcion(actual.id) : reanudarSuscripcion(actual.id));
      terminar({
        tono: 'exito',
        texto: pausar
          ? 'Tu suscripción quedó pausada: no recibirás entregas ni cobros hasta que la reanudes.'
          : 'Tu suscripción está activa otra vez.',
      });
    } catch (e) {
      setResultado({ tono: 'peligro', texto: aErrorApi(e).message });
    } finally {
      setOcupado(false);
      setPausando(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={local.contenido}
      refreshControl={<RefreshControl refreshing={cargando} onRefresh={() => void recargar()} tintColor={color.cafe} />}
    >
      <View style={{ gap: 2 }}>
        <Text style={estilos.subtitulo}>Hola,</Text>
        <Titulo>{correo.split('@')[0]}</Titulo>
      </View>

      {resultado && <Aviso tono={resultado.tono} texto={resultado.texto} />}

      {!actual ? (
        <Tarjeta>
          <Vacio
            titulo="Aún no tienes una suscripción activa"
            texto="Suscríbete desde el portal de GoCoffee con esta misma cuenta y aquí verás tus entregas."
          />
        </Tarjeta>
      ) : (
        <>
          {vigentes.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {vigentes.map((s) => (
                <Boton
                  key={s.id}
                  texto={`${s.plan?.nombre ?? 'Plan'} #${s.id}`}
                  variante={s.id === actual.id ? 'primario' : 'secundario'}
                  onPress={() => setElegida(s.id)}
                  estilo={{ minHeight: 40, paddingHorizontal: 14 }}
                />
              ))}
            </ScrollView>
          )}

          <Tarjeta estilo={local.principal}>
            <View style={local.fila}>
              <Text style={local.etiquetaClara}>TU PRÓXIMA ENTREGA</Text>
              <Etiqueta texto={NOMBRE_ESTADO_SUSCRIPCION[actual.estadoSuscripcion]} tono={TONO_SUSCRIPCION[actual.estadoSuscripcion]} />
            </View>
            {proximo ? (
              <>
                <Text style={local.cuando}>{enCuantosDias(fechaDeCiclo(proximo))}</Text>
                <Text style={local.fecha}>{capitalizar(fechaLarga(fechaDeCiclo(proximo)))}</Text>
                <Text style={local.detalle}>
                  {actual.plan?.nombre ?? 'Plan'} · {actual.plan?.cantidadBolsas ?? ''} {actual.plan?.cantidadBolsas === 1 ? 'bolsa' : 'bolsas'} · molienda{' '}
                  {NOMBRE_MOLIENDA[actual.tipoMolienda].toLowerCase()}
                </Text>
                <View style={[local.fila, { justifyContent: 'flex-start' }]}>
                  <Etiqueta texto={NOMBRE_ESTADO_ENTREGA[proximo.entrega!.estadoEntrega]} tono={TONO_ENTREGA[proximo.entrega!.estadoEntrega]} />
                  {proximo.cobro?.estado === 'PAGADO' && <Etiqueta texto="Pagada" tono="exito" />}
                </View>
                {puedeSaltar(actual, proximo) ? (
                  <Boton texto="Saltar esta entrega" onPress={() => saltar.pedir(actual, proximo)} />
                ) : (
                  <Text style={local.nota}>
                    {proximo.entrega?.estadoEntrega === 'PROGRAMADA'
                      ? 'Esta entrega ya está pagada y se prepara pronto, así que ya no se puede saltar.'
                      : 'Tu caja ya se está preparando o va en camino.'}
                  </Text>
                )}
              </>
            ) : (
              <Text style={local.detalle}>
                {actual.estadoSuscripcion === 'PAUSADA'
                  ? 'Tu suscripción está pausada: no hay entregas programadas.'
                  : actual.estadoSuscripcion === 'SUSPENDIDA'
                    ? 'Tu suscripción está suspendida por un cobro pendiente. GoCoffee te contactará para regularizarlo.'
                    : 'Todavía no hay una entrega programada. Desliza hacia abajo para actualizar.'}
              </Text>
            )}
            <Text style={local.nota}>Llega los {NOMBRE_DIA[actual.diaSemanaEntrega].toLowerCase()} a {actual.direccionEntrega.calle} {actual.direccionEntrega.numeroCasa}.</Text>
          </Tarjeta>

          {actual.estadoSuscripcion === 'ACTIVA' && (
            <Boton texto="Pausar mi suscripción" variante="secundario" onPress={() => setPausando(true)} />
          )}
          {actual.estadoSuscripcion === 'PAUSADA' && (
            <Boton texto="Reanudar mi suscripción" ocupado={ocupado} onPress={() => void cambiarPausa(false)} />
          )}
        </>
      )}

      <TarjetaRecordatorios suscripciones={suscripciones} />

      {saltar.dialogo}
      <Confirmar
        visible={pausando}
        titulo="¿Pausar tu suscripción?"
        textoConfirmar="Sí, pausar"
        ocupado={ocupado}
        onConfirmar={() => void cambiarPausa(true)}
        onCancelar={() => !ocupado && setPausando(false)}
      >
        <Text style={estilos.subtitulo}>
          No recibirás entregas ni cobros mientras esté pausada. Las entregas que ya pagaste se respetan. Puedes reanudarla cuando quieras.
        </Text>
      </Confirmar>
    </ScrollView>
  );
}

const local = StyleSheet.create({
  contenido: { padding: 18, gap: 16, paddingBottom: 28 },
  principal: { backgroundColor: color.tinta, borderColor: color.tinta, gap: 8, padding: 20 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  etiquetaClara: { color: color.cafe, fontWeight: '800', letterSpacing: 1.2, fontSize: 12 },
  cuando: { color: '#fff', fontSize: 34, fontWeight: '800' },
  fecha: { color: '#dfe6ec', fontSize: 17 },
  detalle: { color: '#dfe6ec', fontSize: 15, lineHeight: 21 },
  nota: { color: '#9aa7b4', fontSize: 14, lineHeight: 20 },
});
