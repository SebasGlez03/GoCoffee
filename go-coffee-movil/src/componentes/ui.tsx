import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { color, tono, TOQUE, type Tono } from '../tema';

export function Boton({
  texto,
  onPress,
  variante = 'primario',
  ocupado = false,
  deshabilitado = false,
  estilo,
}: {
  texto: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'peligro';
  ocupado?: boolean;
  deshabilitado?: boolean;
  estilo?: ViewStyle;
}) {
  const inactivo = ocupado || deshabilitado;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactivo, busy: ocupado }}
      disabled={inactivo}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.boton,
        variante === 'primario' && estilos.primario,
        variante === 'secundario' && estilos.secundario,
        variante === 'peligro' && estilos.peligro,
        pressed && { opacity: 0.85 },
        inactivo && { opacity: 0.55 },
        estilo,
      ]}
    >
      {ocupado ? (
        <ActivityIndicator color={variante === 'primario' ? '#fff' : color.cafe} />
      ) : (
        <Text
          style={[
            estilos.textoBoton,
            variante === 'primario' && { color: '#fff' },
            variante === 'peligro' && { color: color.error },
          ]}
        >
          {texto}
        </Text>
      )}
    </Pressable>
  );
}

export function Tarjeta({ children, estilo }: { children: ReactNode; estilo?: ViewStyle }) {
  return <View style={[estilos.tarjeta, estilo]}>{children}</View>;
}

export function Etiqueta({ texto, tono: t = 'neutro' }: { texto: string; tono?: Tono }) {
  return (
    <View style={[estilos.etiqueta, { backgroundColor: tono[t].fondo }]}>
      <Text style={[estilos.textoEtiqueta, { color: tono[t].texto }]}>{texto}</Text>
    </View>
  );
}

export function Aviso({ texto, tono: t = 'info', children }: { texto: string; tono?: Tono; children?: ReactNode }) {
  return (
    <View
      accessibilityRole="alert"
      style={[estilos.aviso, { backgroundColor: tono[t].fondo, borderLeftColor: tono[t].texto }]}
    >
      <Text style={[estilos.textoAviso, { color: tono[t].texto }]}>{texto}</Text>
      {children}
    </View>
  );
}

export function Titulo({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={estilos.titulo}>
      {children}
    </Text>
  );
}

export function Subtitulo({ children }: { children: ReactNode }) {
  return <Text style={estilos.subtitulo}>{children}</Text>;
}

export function Cargando({ texto }: { texto: string }) {
  return (
    <View style={estilos.centro}>
      <ActivityIndicator size="large" color={color.cafe} />
      <Text style={estilos.suave}>{texto}</Text>
    </View>
  );
}

export function Vacio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <View style={estilos.centro}>
      <Text style={estilos.tituloVacio}>{titulo}</Text>
      <Text style={[estilos.suave, { textAlign: 'center' }]}>{texto}</Text>
      {children}
    </View>
  );
}

export const estilos = StyleSheet.create({
  boton: {
    minHeight: TOQUE,
    borderRadius: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primario: { backgroundColor: color.cafe },
  secundario: { backgroundColor: color.superficie, borderWidth: 1, borderColor: color.borde },
  peligro: { backgroundColor: color.errorFondo },
  textoBoton: { fontSize: 16, fontWeight: '700', color: color.tinta },
  tarjeta: {
    backgroundColor: color.superficie,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: color.borde,
    gap: 10,
  },
  etiqueta: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  textoEtiqueta: { fontSize: 13, fontWeight: '700' },
  aviso: { borderRadius: 14, padding: 14, borderLeftWidth: 4, gap: 10 },
  textoAviso: { fontSize: 15, lineHeight: 21, fontWeight: '500' },
  titulo: { fontSize: 28, fontWeight: '800', color: color.tinta },
  subtitulo: { fontSize: 15, color: color.suave, lineHeight: 21 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 28 },
  suave: { color: color.suave, fontSize: 15 },
  tituloVacio: { fontSize: 20, fontWeight: '700', color: color.tinta, textAlign: 'center' },
});
