import { useEffect, useState } from 'react';

/*
 * FASE 0 (temporal): solo comprueba que el panel arranca y que el servicio
 * le permite conectarse (CORS). En la fase 1 este archivo se reemplaza.
 */
const urlApi = import.meta.env.VITE_API_URL?.trim();
if (!urlApi) {
  throw new Error('Falta la variable de entorno VITE_API_URL. Copia .env.example a .env.');
}
const URL_API = urlApi.replace(/\/+$/, '');

type Estado = 'revisando' | 'conectado' | 'sin-conexion';

export default function App() {
  const [estado, setEstado] = useState<Estado>('revisando');
  const [planes, setPlanes] = useState(0);

  useEffect(() => {
    fetch(`${URL_API}/planes`)
      .then((r) => r.json() as Promise<{ data: unknown[] }>)
      .then((sobre) => {
        setPlanes(sobre.data.length);
        setEstado('conectado');
      })
      .catch(() => setEstado('sin-conexion'));
  }, []);

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '3rem', lineHeight: 1.6 }}>
      <h1>GoCoffee · Panel administrativo</h1>
      <p>Fase 0: el panel arrancó en el puerto 5174.</p>
      <p>Servicio: {URL_API}</p>
      {estado === 'revisando' && <p>Revisando la conexión con el servicio…</p>}
      {estado === 'conectado' && <p style={{ color: 'green' }}>✅ Conectado. El servicio respondió {planes} planes.</p>}
      {estado === 'sin-conexion' && (
        <p style={{ color: 'crimson' }}>
          ❌ Sin conexión. Revisa que el backend esté corriendo y que FRONTEND_URL incluya http://localhost:5174.
        </p>
      )}
    </main>
  );
}