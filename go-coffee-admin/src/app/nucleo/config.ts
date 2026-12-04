import { environment } from '../../environments/environment';

const apiUrl = environment.apiUrl?.trim();

if (!apiUrl) {
  throw new Error(
    'Falta apiUrl en src/environments/environment.development.ts: escribe la dirección del servicio (por ejemplo, http://localhost:3000).',
  );
}

/** Dirección del servicio. Se configura en src/environments/. */
export const API_URL = apiUrl.replace(/\/+$/, '');