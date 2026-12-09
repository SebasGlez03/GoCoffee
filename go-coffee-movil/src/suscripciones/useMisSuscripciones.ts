import { useCallback, useEffect, useState } from 'react';
import { aErrorApi, type ErrorApi } from '../compartido/api/errores';
import type { Suscripcion } from '../compartido/tipos';
import { programar } from '../recordatorios/recordatorios';
import { ordenarSuscripciones } from './reglasSuscripcion';
import { traerMisSuscripciones } from './suscripciones.servicio';

/** Suscripciones del cliente. Cada vez que se cargan se reprograman los recordatorios. */
export function useMisSuscripciones() {
  const [datos, setDatos] = useState<Suscripcion[] | null>(null);
  const [error, setError] = useState<ErrorApi | null>(null);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      const lista = ordenarSuscripciones(await traerMisSuscripciones());
      setDatos(lista);
      setError(null);
      void programar(lista);
    } catch (e) {
      setError(aErrorApi(e));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { datos, error, cargando, recargar };
}
