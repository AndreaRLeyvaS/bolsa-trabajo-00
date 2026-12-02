import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth.api';
import { tokenStorage } from '../api/cliente';

const AuthContext = createContext(null);

// Vista principal de cada rol después de iniciar sesión.
export const RUTA_INICIO = {
  ESTUDIANTE: '/convocatorias',
  EMPRESA: '/empresa/convocatorias',
  ADMIN: '/', // sin HU-7 en un grupo de 5, el admin no tiene panel propio
};

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true); // validando el token guardado
  // true cuando el usuario cerró sesión a propósito (ver RutaProtegida)
  const [cerroSesion, setCerroSesion] = useState(false);

  // Al abrir la app: si hay token guardado, se pide el usuario a la API.
  useEffect(() => {
    if (!tokenStorage.obtener()) {
      setCargando(false);
      return;
    }
    authApi
      .me()
      .then(setUsuario)
      .catch((error) => {
        // Token vencido, inválido o cuenta bloqueada: se descarta.
        // Si solo falló la conexión, se conserva para el siguiente intento.
        if (error.status !== 0) tokenStorage.borrar();
      })
      .finally(() => setCargando(false));
  }, []);

  // cliente.js avisa cuando la API rechaza el token en medio de la navegación
  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener('sesion-expirada', alExpirar);
    return () => window.removeEventListener('sesion-expirada', alExpirar);
  }, []);

  const iniciarSesion = useCallback((sesion) => {
    tokenStorage.guardar(sesion.token);
    setCerroSesion(false);
    setUsuario(sesion.usuario);
    return sesion.usuario;
  }, []);

  const login = useCallback(
    async (correo, password) => iniciarSesion(await authApi.login(correo, password)),
    [iniciarSesion],
  );

  // Vuelve a pedir el usuario (p. ej. después de editar el nombre en el perfil)
  const refrescarUsuario = useCallback(async () => {
    try {
      setUsuario(await authApi.me());
    } catch {
      // si falla, se mantiene el usuario actual
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // aunque falle la API, la sesión se cierra en el cliente
    }
    tokenStorage.borrar();
    setCerroSesion(true);
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando, cerroSesion, login, logout, iniciarSesion, refrescarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
