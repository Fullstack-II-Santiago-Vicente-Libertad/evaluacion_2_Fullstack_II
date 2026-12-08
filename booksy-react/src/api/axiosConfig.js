import axios from 'axios';

const TOKEN_KEY = 'booksy_token';
const USUARIO_KEY = 'booksy_usuario';

export const obtenerToken = () => localStorage.getItem(TOKEN_KEY);
export const guardarToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const eliminarToken = () => localStorage.removeItem(TOKEN_KEY);

export const obtenerUsuario = () => {
  try {
    return JSON.parse(localStorage.getItem(USUARIO_KEY));
  } catch {
    return null;
  }
};
export const guardarUsuario = (usuario) => localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
export const eliminarUsuario = () => localStorage.removeItem(USUARIO_KEY);

// En desarrollo, Vite redirige /api a http://localhost:8081 (ver vite.config.js).
// Se puede sobrescribir con la variable VITE_API_URL.
const api = axios.create({
  baseURL: import.meta.env?.VITE_API_URL ?? '/api/v2',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Agrega el JWT a cada petición
api.interceptors.request.use((config) => {
  const token = obtenerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el token expiró o es inválido, se cierra la sesión guardada
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const esAuth = error.config?.url?.startsWith('/auth/');
    if (!esAuth && (status === 401 || status === 403)) {
      eliminarToken();
      eliminarUsuario();
    }
    return Promise.reject(error);
  },
);

// El backend responde en formato HAL: las listas vienen en _embedded.<entidad>List
export const extraerLista = (data) => {
  const embedded = data?._embedded;
  if (!embedded) return [];
  return Object.values(embedded)[0] ?? [];
};

// Convierte un error de Axios en un texto para mostrar al usuario
export const mensajeDeError = (error) => {
  if (!error.response) return 'No se pudo conectar con el servidor. Intenta más tarde.';
  const data = error.response.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.mensaje) return data.mensaje;
  // Errores de validación de ms-usuarios: { campo: "mensaje", ... }
  if (data && typeof data === 'object') {
    const mensajes = Object.values(data).filter((valor) => typeof valor === 'string');
    if (mensajes.length) return mensajes.join(' ');
  }
  return 'Ocurrió un error inesperado.';
};

export default api;
