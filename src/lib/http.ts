/**
 * Cliente HTTP de la aplicación.
 *
 * Expone una instancia configurada de HttpClient para consumir la API del backend.
 * La base URL depende del entorno: en desarrollo el proxy de Vite reenvía /api al backend.
 */

import { HttpClient } from './httpClient';

/**
 * Devuelve la base URL para las peticiones según el entorno.
 * - DEV: '/api' — el proxy (vite.config) intercepta y reenvía al backend sin prefijo /api.
 * - PROD: '' — peticiones relativas al dominio donde se sirve la app.
 */
const getBaseURL = (): string => {
  return import.meta.env.DEV ? '/api' : '';
};

/** Instancia única del cliente HTTP usada por los servicios de API (lib/api/*). */
export const http: HttpClient = new HttpClient({
  baseURL: getBaseURL(),
  acceptedStatusCodes: ['OK', 'SUCCESS'],
  defaultTimeoutMs: 60_000,
  throttleMs: 0,
  loginRedirectUrl: '/login',
  defaultCredentials: 'include',
  getAuthToken: () => {
    return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  },
});