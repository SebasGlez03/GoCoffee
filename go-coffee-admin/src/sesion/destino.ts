/** A dónde regresar al usuario después de iniciar sesión. */
export function destinoSeguro(desde: unknown, porDefecto = '/tablero'): string {
  if (typeof desde !== 'string') return porDefecto;
  if (!desde.startsWith('/') || desde.startsWith('//')) return porDefecto;
  if (desde.startsWith('/entrar')) return porDefecto;
  return desde;
}