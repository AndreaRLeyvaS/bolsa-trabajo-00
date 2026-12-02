// HU-1 · 1.7.1 Acceso denegado: el usuario tiene sesión pero su rol no puede ver la página
import { Link } from 'react-router-dom';
import { useAuth, RUTA_INICIO } from '../../context/AuthContext';

const TIPO_CUENTA = { ESTUDIANTE: 'estudiante', EMPRESA: 'empresa', ADMIN: 'administrador' };

export default function Error403() {
  const { usuario } = useAuth();

  return (
    <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
      <h1 className="text-9xl font-bold text-[#123A5F] mb-4">403</h1>
      <h2 className="text-3xl font-bold text-[#67757F] mb-4">Acceso denegado</h2>
      <p className="text-[#67757F] mb-8 max-w-md">
        {usuario
          ? `Entraste como ${usuario.nombre} (cuenta de ${TIPO_CUENTA[usuario.rol] ?? usuario.rol}). Esta página es para otro tipo de cuenta.`
          : 'No tienes permiso para ver esta página. Inicia sesión con la cuenta adecuada.'}
      </p>
      <Link
        to={usuario ? (RUTA_INICIO[usuario.rol] ?? '/') : '/login'}
        className="px-6 py-3 bg-[#123A5F] text-white rounded font-bold hover:bg-[#0C2A46] transition"
      >
        {usuario ? 'Ir a mi inicio' : 'Iniciar sesión'}
      </Link>
    </div>
  );
}
