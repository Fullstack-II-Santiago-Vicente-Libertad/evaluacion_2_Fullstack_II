import api, { guardarToken, guardarUsuario, eliminarToken, eliminarUsuario } from './axiosConfig';

// Respuesta: { token, tipo, nombre, email, rol }
export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  const usuario = { nombre: data.nombre, email: data.email, rol: data.rol };
  guardarToken(data.token);
  guardarUsuario(usuario);
  return usuario;
};

export const logout = () => {
  eliminarToken();
  eliminarUsuario();
};

// Booksy lo reenvía a ms-usuarios, que crea el usuario con rol CLIENTE.
// Respuesta: { idUsuario, nombre, email, rol }
export const registrar = async ({ nombre, email, password, confirmarPassword }) => {
  const { data } = await api.post('/auth/registro', { nombre, email, password, confirmarPassword });
  return data;
};

// Respuesta: { mensaje }
export const recuperarPassword = async ({ email, passwordActual, password, confirmarPassword }) => {
  const { data } = await api.post('/auth/recuperar-password', { email, passwordActual, password, confirmarPassword });
  return data;
};
