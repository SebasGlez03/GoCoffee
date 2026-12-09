import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { URL_API } from '../compartido/api/cliente';
import type { Suscripcion } from '../compartido/tipos';
import { Boton, Tarjeta, Titulo, estilos } from '../componentes/ui';
import { TarjetaRecordatorios } from '../recordatorios/TarjetaRecordatorios';
import { useSesion } from '../sesion/Sesion';
import { color } from '../tema';

export function Cuenta({ suscripciones }: { suscripciones: Suscripcion[] }) {
  const { usuario, salir } = useSesion();
  return (
    <ScrollView contentContainerStyle={local.contenido}>
      <Titulo>Cuenta</Titulo>
      <Tarjeta>
        <Text style={local.dato}>Correo</Text>
        <Text style={local.valor}>{usuario?.email}</Text>
      </Tarjeta>

      <TarjetaRecordatorios suscripciones={suscripciones} completa />

      <Tarjeta>
        <Text style={local.dato}>Cambiar de plan, día o dirección</Text>
        <Text style={estilos.subtitulo}>Estas opciones están en el portal de GoCoffee, con la misma cuenta.</Text>
      </Tarjeta>

      <View style={{ gap: 6 }}>
        <Boton texto="Cerrar sesión" variante="peligro" onPress={() => void salir('Cerraste sesión.')} />
        <Text style={local.servidor}>Servicio: {URL_API}</Text>
      </View>
    </ScrollView>
  );
}

const local = StyleSheet.create({
  contenido: { padding: 18, gap: 16, paddingBottom: 28 },
  dato: { fontSize: 13, fontWeight: '700', color: color.suave },
  valor: { fontSize: 17, fontWeight: '600', color: color.tinta },
  servidor: { color: color.suave, fontSize: 12, textAlign: 'center' },
});
