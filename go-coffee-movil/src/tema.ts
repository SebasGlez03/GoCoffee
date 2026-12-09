/** Colores y medidas de la app, los mismos tonos del portal. */
export const color = {
  fondo: '#f7f1ea',
  superficie: '#ffffff',
  tinta: '#1b2530',
  texto: '#1f2933',
  suave: '#5f6b7a',
  borde: '#e3dbd1',
  cafe: '#b7793f',
  cafeOscuro: '#8a5527',
  cafeSuave: '#f3e5d6',
  exito: '#2f7d4f',
  exitoFondo: '#e6f4ea',
  error: '#b3402f',
  errorFondo: '#fce8e6',
  advertencia: '#8a4b00',
  advertenciaFondo: '#fef4dc',
  info: '#1f5f9e',
  infoFondo: '#e8f0fb',
  neutroFondo: '#eef0f2',
};

export const tono = {
  exito: { fondo: color.exitoFondo, texto: color.exito },
  peligro: { fondo: color.errorFondo, texto: color.error },
  advertencia: { fondo: color.advertenciaFondo, texto: color.advertencia },
  info: { fondo: color.infoFondo, texto: color.info },
  neutro: { fondo: color.neutroFondo, texto: color.suave },
} as const;

export type Tono = keyof typeof tono;

/** Altura mínima de cualquier cosa que se toca (recomendación de Apple y Google). */
export const TOQUE = 48;
