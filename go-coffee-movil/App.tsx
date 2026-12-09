import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Aviso, Boton, Cargando } from './src/componentes/ui';
import { Cuenta } from './src/pantallas/Cuenta';
import { Entrar } from './src/pantallas/Entrar';
import { Entregas } from './src/pantallas/Entregas';
import { Inicio } from './src/pantallas/Inicio';
import { alTocarRecordatorio, configurarPresentacion, type DatosRecordatorio } from './src/recordatorios/recordatorios';
import { ProveedorSesion, useSesion } from './src/sesion/Sesion';
import { useMisSuscripciones } from './src/suscripciones/useMisSuscripciones';
import { color, TOQUE } from './src/tema';

configurarPresentacion();

type Pestana = 'inicio' | 'entregas' | 'cuenta';

const PESTANAS: { clave: Pestana; texto: string; icono: string }[] = [
  { clave: 'inicio', texto: 'Inicio', icono: '☕' },
  { clave: 'entregas', texto: 'Entregas', icono: '📦' },
  { clave: 'cuenta', texto: 'Cuenta', icono: '👤' },
];

function Principal() {
  const { usuario } = useSesion();
  const { datos, error, cargando, recargar } = useMisSuscripciones();
  const [pestana, setPestana] = useState<Pestana>('inicio');
  const [resaltada, setResaltada] = useState<DatosRecordatorio | null>(null);

  // Al tocar un recordatorio se abre la pestaña de entregas con esa entrega marcada.
  useEffect(
    () =>
      alTocarRecordatorio((datosRecordatorio) => {
        setResaltada(datosRecordatorio);
        setPestana('entregas');
        void recargar();
      }),
    [recargar],
  );

  const suscripciones = datos ?? [];

  let contenido;
  if (datos === null && cargando) {
    contenido = <Cargando texto="Cargando tus entregas…" />;
  } else if (datos === null && error) {
    contenido = (
      <View style={local.error}>
        <Aviso
          tono="peligro"
          texto={
            error.tipo === 'sin-conexion'
              ? 'No pudimos conectarnos con GoCoffee. Revisa tu conexión a internet y que el servicio esté encendido.'
              : error.message
          }
        />
        <Boton texto="Intentar de nuevo" onPress={() => void recargar()} />
      </View>
    );
  } else if (pestana === 'inicio') {
    contenido = <Inicio suscripciones={suscripciones} cargando={cargando} recargar={recargar} correo={usuario?.email ?? ''} />;
  } else if (pestana === 'entregas') {
    contenido = <Entregas suscripciones={suscripciones} cargando={cargando} recargar={recargar} resaltada={resaltada} />;
  } else {
    contenido = <Cuenta suscripciones={suscripciones} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.fondo }} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1 }}>{contenido}</View>
      <SafeAreaView edges={['bottom']} style={local.barra}>
        <View style={local.pestanas} accessibilityRole="tablist">
          {PESTANAS.map((p) => {
            const activa = p.clave === pestana;
            return (
              <Pressable
                key={p.clave}
                accessibilityRole="tab"
                accessibilityState={{ selected: activa }}
                onPress={() => {
                  if (p.clave !== 'entregas') setResaltada(null);
                  setPestana(p.clave);
                }}
                style={local.pestana}
              >
                <Text style={{ fontSize: 20, opacity: activa ? 1 : 0.55 }}>{p.icono}</Text>
                <Text style={[local.textoPestana, activa && { color: color.cafeOscuro }]}>{p.texto}</Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

function Contenido() {
  const { estado } = useSesion();
  if (estado === 'cargando') return <Cargando texto="Abriendo GoCoffee…" />;
  if (estado === 'sin-sesion') return <Entrar />;
  return <Principal />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ProveedorSesion>
        <StatusBar style="dark" />
        <Contenido />
      </ProveedorSesion>
    </SafeAreaProvider>
  );
}

const local = StyleSheet.create({
  error: { flex: 1, justifyContent: 'center', padding: 22, gap: 14 },
  barra: { backgroundColor: color.superficie, borderTopWidth: 1, borderTopColor: color.borde },
  pestanas: { flexDirection: 'row' },
  pestana: { flex: 1, minHeight: TOQUE + 8, alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 6 },
  textoPestana: { fontSize: 12, fontWeight: '700', color: color.suave },
});
