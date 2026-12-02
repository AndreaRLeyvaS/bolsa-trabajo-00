import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Uso en App.jsx:
// <Route element={<RutaProtegida roles={['EMPRESA']} />}> ...rutas... </Route>
export default function RutaProtegida({ roles }) {
  const { usuario, cargando, cerroSesion } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <p className="py-20 text-center text-sm text-[#67757F]">Cargando sesión...</p>;
  }
  if (!usuario) {
    // "desde" sirve para volver a la página después de iniciar sesión.
    // Si el usuario cerró sesión a propósito no se guarda: quien entre después
    // (quizá con otro rol) no debe caer en la página del anterior.
    return <Navigate to="/login" replace state={cerroSesion ? undefined : { desde: location.pathname }} />;
  }
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/acceso-denegado" replace />;
  }
  return <Outlet />;
}
