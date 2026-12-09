import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color } from '../tema';
import { Boton } from './ui';

/** Confirmación antes de una acción que no se puede deshacer. */
export function Confirmar({
  visible,
  titulo,
  textoConfirmar,
  peligro = false,
  ocupado = false,
  onConfirmar,
  onCancelar,
  children,
}: {
  visible: boolean;
  titulo: string;
  textoConfirmar: string;
  peligro?: boolean;
  ocupado?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
  children: ReactNode;
}) {
  const margen = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar}>
      <Pressable style={estilos.fondo} onPress={ocupado ? undefined : onCancelar} accessibilityLabel="Cerrar">
        <Pressable style={[estilos.hoja, { paddingBottom: 22 + margen.bottom }]} onPress={() => undefined}>
          <Text accessibilityRole="header" style={estilos.titulo}>
            {titulo}
          </Text>
          <View style={{ gap: 6 }}>{children}</View>
          <View style={estilos.acciones}>
            <Boton texto={textoConfirmar} variante={peligro ? 'peligro' : 'primario'} ocupado={ocupado} onPress={onConfirmar} />
            <Boton texto="Volver" variante="secundario" deshabilitado={ocupado} onPress={onCancelar} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(20, 24, 30, 0.5)', justifyContent: 'flex-end' },
  hoja: {
    backgroundColor: color.superficie,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    gap: 14,
  },
  titulo: { fontSize: 20, fontWeight: '800', color: color.tinta },
  acciones: { gap: 10, marginTop: 6 },
});
