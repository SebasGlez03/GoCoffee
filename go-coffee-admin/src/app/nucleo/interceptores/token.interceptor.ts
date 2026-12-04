import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Sesion } from '../../sesion/sesion';
import { API_URL } from '../config';

/** Agrega la credencial a cada petición al servicio, sin que cada pantalla se ocupe. */
export const tokenInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const token = inject(Sesion).token();
  if (!token || !peticion.url.startsWith(API_URL)) return siguiente(peticion);
  return siguiente(peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};