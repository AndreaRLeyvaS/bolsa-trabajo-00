import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  // El pie depende del rol del usuario con sesión
  const { usuario } = useAuth();

  // 1. ROL ADMINISTRADOR: Barra de soporte de una línea
  if (usuario?.rol === 'ADMIN') {
    return (
      <footer className="bg-white border-t border-[#DCE3EA] py-3 px-6 text-xs text-[#67757F] font-sans">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <span className="font-semibold text-[#123A5F]">PrácticaLima Panel de administración</span>
          <span>Soporte TI: soporte-ti@ulima.edu.pe anexo 6767</span>
        </div>
      </footer>
    );
  }

  // 3. ROL EMPRESA: Barra de soporte de una línea
  const esRutaEmpresa = usuario?.rol === 'EMPRESA';

  if (esRutaEmpresa) {
    return (
      <footer className="bg-[#0C2945] border-t border-[#0C2945] py-3 px-6 text-xs text-[#67757F] font-sans">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <span className="font-semibold text-[#9EB3C6]">PrácticaLima Panel de empresa</span>
          <span className="text-[#9EB3C6]">Soporte: empresas@ulima.edu.pe (01) 437 6767</span>
        </div>
      </footer>
    );
  }

  // 4. ROL VISITANTE Y ESTUDIANTE: pie completo. Todos los enlaces llevan a
  //    páginas que existen (antes eran anclas sueltas que no hacían nada).
  const esEstudiante = usuario?.rol === 'ESTUDIANTE';
  const plataforma = esEstudiante
    ? [
        ['/convocatorias', 'Convocatorias'],
        ['/postulaciones', 'Mis postulaciones'],
        ['/guardadas', 'Guardadas'],
      ]
    : [
        ['/convocatorias', 'Convocatorias'],
        ['/registro-estudiante', 'Crear cuenta de estudiante'],
        ['/registro-empresa', 'Publicar convocatoria'],
      ];
  const ayuda = [
    ['/#como-funciona', 'Cómo funciona'],
    [esEstudiante ? '/cambiar-password' : '/recuperar', esEstudiante ? 'Cambiar contraseña' : '¿Olvidaste tu contraseña?'],
    [esEstudiante ? '/estudiante/perfil' : '/login', esEstudiante ? 'Mi perfil' : 'Iniciar sesión'],
  ];

  return (
    <footer className="bg-[#0C2A46] px-6 pt-8 pb-6 text-white font-sans">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">

        {/* Nombre y descripción */}
        <div className="lg:col-span-2">
          <p className="font-bold">PrácticaLima</p>
          <p className="mt-2 max-w-[280px] text-xs leading-5 text-[#A3B8C9]">
            Bolsa de prácticas pre-profesionales para estudiantes de la Universidad de Lima.
          </p>
        </div>

        {/* Plataforma */}
        <div>
          <h2 className="text-xs tracking-widest text-[#A3B8C9]">PLATAFORMA</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-200">
            {plataforma.map(([to, texto]) => (
              <li key={to}><Link to={to} className="hover:text-white">{texto}</Link></li>
            ))}
          </ul>
        </div>

        {/* Ayuda */}
        <div>
          <h2 className="text-xs tracking-widest text-[#A3B8C9]">AYUDA</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-200">
            {ayuda.map(([to, texto]) => (
              <li key={to}><Link to={to} className="hover:text-white">{texto}</Link></li>
            ))}
          </ul>
        </div>

        {/* Contacto */}
        <div>
          <h2 className="text-xs tracking-widest text-[#A3B8C9]">CONTACTO</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-200">
            <li>
              <a href="mailto:practicas@ulima.edu.pe" className="hover:text-white">practicas@ulima.edu.pe</a>
            </li>
            <li>Av. Javier Prado Este 4600</li>
            <li>Sede Monterrico, Lima</li>
          </ul>
        </div>
      </div>

      {/* Derechos */}
      <p className="mx-auto mt-8 max-w-[1200px] border-t border-white/10 pt-4 text-xs text-[#A3B8C9]">
        © {new Date().getFullYear()} Universidad de Lima · Proyecto del curso Programación Web
      </p>
    </footer>
  );
}
