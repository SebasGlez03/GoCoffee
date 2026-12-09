import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { URL_API } from '../compartido/api/cliente';
import { aErrorApi } from '../compartido/api/errores';
import { Aviso, Boton } from '../componentes/ui';
import { useSesion } from '../sesion/Sesion';
import { color, TOQUE } from '../tema';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Entrar() {
  const { entrar, aviso } = useSesion();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errorEmail = !email.trim() ? 'Escribe tu correo.' : !CORREO.test(email.trim()) ? 'Revisa tu correo.' : null;
  const errorPassword = !password ? 'Escribe tu contraseña.' : null;

  async function enviar() {
    setEnviado(true);
    setError(null);
    if (errorEmail || errorPassword) return;
    setOcupado(true);
    try {
      await entrar({ email: email.trim(), password });
    } catch (e) {
      setError(aErrorApi(e).message);
      setOcupado(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.tinta }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 8, marginBottom: 12 }}>
            <Text style={estilos.marca}>☕ GO_COFFEE</Text>
            <Text style={estilos.titulo}>Tu café, en tu bolsillo.</Text>
            <Text style={estilos.bajada}>Revisa tu próxima entrega, sáltala si no vas a estar y recibe un aviso un día antes.</Text>
          </View>

          <View style={estilos.hoja}>
            {aviso && <Aviso tono="info" texto={aviso} />}
            {error && <Aviso tono="peligro" texto={error} />}

            <View style={{ gap: 6 }}>
              <Text style={estilos.etiqueta}>Correo</Text>
              <TextInput
                style={[estilos.campo, enviado && errorEmail ? estilos.campoError : null]}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="username"
                returnKeyType="next"
                placeholder="tu@correo.com"
                accessibilityLabel="Correo"
              />
              {enviado && errorEmail && <Text style={estilos.error}>{errorEmail}</Text>}
            </View>

            <View style={{ gap: 6 }}>
              <Text style={estilos.etiqueta}>Contraseña</Text>
              <TextInput
                style={[estilos.campo, enviado && errorPassword ? estilos.campoError : null]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={() => void enviar()}
                accessibilityLabel="Contraseña"
              />
              {enviado && errorPassword && <Text style={estilos.error}>{errorPassword}</Text>}
            </View>

            <Boton texto="Entrar" ocupado={ocupado} onPress={() => void enviar()} />
            <Text style={estilos.nota}>¿Aún no tienes suscripción? Suscríbete desde el portal de GoCoffee y luego entra aquí con la misma cuenta.</Text>
          </View>

          <Text style={estilos.servidor}>Servicio: {URL_API}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 22, gap: 14 },
  marca: { color: color.cafe, fontWeight: '800', letterSpacing: 1, fontSize: 15 },
  titulo: { color: '#fff', fontSize: 32, fontWeight: '800' },
  bajada: { color: '#b9c4cf', fontSize: 16, lineHeight: 22 },
  hoja: { backgroundColor: color.fondo, borderRadius: 24, padding: 20, gap: 16 },
  etiqueta: { fontSize: 15, fontWeight: '600', color: color.tinta },
  campo: {
    minHeight: TOQUE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.borde,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    fontSize: 17,
    color: color.texto,
  },
  campoError: { borderColor: color.error, borderWidth: 2 },
  error: { color: color.error, fontSize: 14 },
  nota: { color: color.suave, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  servidor: { color: '#6f7d8b', fontSize: 12, textAlign: 'center' },
});
