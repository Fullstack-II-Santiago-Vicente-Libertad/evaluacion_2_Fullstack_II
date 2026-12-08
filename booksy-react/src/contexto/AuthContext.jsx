import { createContext, useContext, useState } from 'react';
import { login, logout } from '../api/auth';
import { obtenerUsuario } from '../api/axiosConfig';

const AuthContext = createContext({
  usuario: null,
  iniciarSesion: async () => {},
  cerrarSesion: () => {},
  aviso: '',
  mostrarAviso: () => {},
  cerrarAviso: () => {},
});

export function AuthProvider({ children }) {
  // Se recupera la sesión guardada para que sobreviva a una recarga de página.
  const [usuario, setUsuario] = useState(obtenerUsuario);
  // Mensaje global (ej. "Cuenta creada") que muestra <AvisoGlobal />.
  const [aviso, setAviso] = useState('');

  async function iniciarSesion(email, password) {
    const datos = await login(email, password);
    setUsuario(datos);
    return datos;
  }

  function cerrarSesion() {
    logout();
    setUsuario(null);
  }

  const valor = {
    usuario,
    iniciarSesion,
    cerrarSesion,
    aviso,
    mostrarAviso: setAviso,
    cerrarAviso: () => setAviso(''),
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
