// Encabezado común. Cambia según el ROL del usuario con sesión (visitante,
// estudiante, empresa o admin), no según la URL.
//
// Pantallas grandes (lg, 1024 px o más): navegación completa, menú de la cuenta
// (avatar ▾) y el botón "Cerrar sesión" siempre visible.
// Pantallas chicas: todo pasa a un panel que se abre con el botón ☰.
// Antes los botones de la derecha se salían de la pantalla en laptops; por eso
// el buscador y el nombre solo se muestran cuando hay espacio (xl, 1280 px).
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, RUTA_INICIO } from '../context/AuthContext';
import { useAviso } from './comunes';
import { iniciales } from '../utils/formato';

// Navegación de cada rol (una sola lista para escritorio y para el menú móvil)
const ENLACES = {
  VISITANTE: [
    { to: '/convocatorias', texto: 'Convocatorias' },
    { to: '/registro-empresa', texto: 'Para empresas' },
    { to: '/#como-funciona', texto: 'Cómo funciona' },
  ],
  ESTUDIANTE: [
    { to: '/convocatorias', texto: 'Convocatorias' },
    { to: '/postulaciones', texto: 'Mis postulaciones' },
    { to: '/guardadas', texto: 'Guardadas' },
    { to: '/estudiante/perfil', texto: 'Mi perfil' },
  ],
  EMPRESA: [
    { to: '/empresa/convocatorias', texto: 'Mis convocatorias', end: true },
    { to: '/empresa/convocatorias/nueva', texto: 'Nueva convocatoria' },
    { to: '/empresa/perfil', texto: 'Perfil de empresa' },
  ],
  ADMIN: [{ to: '/convocatorias', texto: 'Convocatorias' }],
};

// Dos temas: claro (visitante y estudiante) y oscuro (panel de empresa)
const TEMA = {
  claro: {
    header: 'bg-white border-b border-[#DCE3EA] text-[#16212B]',
    enlace: (activo) =>
      `h-full flex items-center whitespace-nowrap border-b-[3px] transition-colors hover:text-[#123A5F] ${
        activo ? 'border-[#123A5F] font-bold text-[#123A5F]' : 'border-transparent text-[#67757F]'
      }`,
    enlaceMovil: (activo) =>
      `block rounded-md px-3 py-2.5 text-[15px] ${activo ? 'bg-[#E6EEF5] font-bold text-[#123A5F]' : 'text-[#16212B] hover:bg-[#F5F7FA]'}`,
    avatar: 'bg-[#123A5F] text-white',
    botonContorno: 'border border-[#DCE3EA] text-[#123A5F] hover:bg-[#F5F7FA]',
    panel: 'bg-white border-t border-[#DCE3EA]',
    separador: 'border-[#DCE3EA]',
    textoSuave: 'text-[#67757F]',
  },
  oscuro: {
    header: 'bg-[#0C2A46] text-white shadow-md',
    enlace: (activo) =>
      `h-full flex items-center whitespace-nowrap border-b-[3px] transition-colors hover:text-white ${
        activo ? 'border-white font-bold text-white' : 'border-transparent text-[#A3B8C9]'
      }`,
    enlaceMovil: (activo) =>
      `block rounded-md px-3 py-2.5 text-[15px] ${activo ? 'bg-white/10 font-bold text-white' : 'text-[#D5E0EA] hover:bg-white/5'}`,
    avatar: 'bg-[#2A5A8B] text-white',
    botonContorno: 'border border-white/30 text-white hover:bg-white/10',
    panel: 'bg-[#0C2A46] border-t border-white/10',
    separador: 'border-white/10',
    textoSuave: 'text-[#A3B8C9]',
  },
};

function Logo({ to, claro = false }) {
  return (
    <Link to={to} className={`flex shrink-0 items-center gap-2 text-lg font-bold ${claro ? 'text-white' : 'text-[#123A5F]'}`}>
      <span aria-hidden="true" className={`flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold ${claro ? 'bg-white text-[#123A5F]' : 'bg-[#123A5F] text-white'}`}>
        PL
      </span>
      PrácticaLima
    </Link>
  );
}

function Buscador({ className = '', alBuscar }) {
  const navigate = useNavigate();
  const [texto, setTexto] = useState('');
  const enviar = (e) => {
    e.preventDefault();
    const q = texto.trim();
    navigate(q ? `/convocatorias?q=${encodeURIComponent(q)}` : '/convocatorias');
    setTexto('');
    alBuscar?.();
  };
  return (
    <form onSubmit={enviar} className={className} role="search">
      <input
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Buscar convocatorias"
        aria-label="Buscar convocatorias"
        className="h-9 w-full rounded-md border border-[#DCE3EA] bg-white px-3 text-sm text-[#16212B] placeholder-[#67757F] focus:border-[#123A5F] focus:outline-none"
      />
    </form>
  );
}

// Ícono ☰ / ✕ dibujado con CSS (sin librerías de íconos)
function IconoMenu({ abierto }) {
  return (
    <span aria-hidden="true" className="relative block h-3.5 w-5">
      <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all ${abierto ? 'top-1.5 rotate-45' : 'top-0'}`} />
      <span className={`absolute left-0 top-1.5 h-0.5 w-5 rounded bg-current transition-opacity ${abierto ? 'opacity-0' : 'opacity-100'}`} />
      <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all ${abierto ? 'top-1.5 -rotate-45' : 'top-3'}`} />
    </span>
  );
}

// Cierra un menú al hacer clic fuera de él o al presionar Escape
function useCerrarAlSalir(abierto, ref, cerrar) {
  useEffect(() => {
    if (!abierto) return undefined;
    const alClic = (e) => {
      if (ref.current && !ref.current.contains(e.target)) cerrar();
    };
    const alTecla = (e) => {
      if (e.key === 'Escape') cerrar();
    };
    document.addEventListener('mousedown', alClic);
    document.addEventListener('keydown', alTecla);
    return () => {
      document.removeEventListener('mousedown', alClic);
      document.removeEventListener('keydown', alTecla);
    };
  }, [abierto, ref, cerrar]);
}

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const avisar = useAviso();
  const { usuario, logout } = useAuth();

  // Los menús recuerdan en qué navegación se abrieron (location.key):
  // al cambiar de página se cierran solos.
  const [panelEn, setPanelEn] = useState(null);
  const [cuentaEn, setCuentaEn] = useState(null);
  const panelAbierto = panelEn === location.key;
  const cuentaAbierta = cuentaEn === location.key;
  const refCuenta = useRef(null);
  const refHeader = useRef(null);
  const cerrarCuenta = useRef(() => setCuentaEn(null)).current;
  const cerrarPanel = useRef(() => setPanelEn(null)).current;
  useCerrarAlSalir(cuentaAbierta, refCuenta, cerrarCuenta);
  useCerrarAlSalir(panelAbierto, refHeader, cerrarPanel);

  const rol = usuario?.rol ?? 'VISITANTE';
  const enlaces = ENLACES[rol] ?? ENLACES.VISITANTE;
  const oscuro = rol === 'EMPRESA';
  const t = TEMA[oscuro ? 'oscuro' : 'claro'];
  const conBuscador = rol !== 'EMPRESA';

  const cerrarSesion = async () => {
    setPanelEn(null);
    setCuentaEn(null);
    await logout();
    avisar('Cerraste sesión. ¡Hasta pronto!');
    navigate('/login', { replace: true });
  };

  // ── VISITANTE ──
  if (!usuario) {
    return (
      <header ref={refHeader} className={`sticky top-0 z-40 ${t.header}`}>
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex h-full items-center gap-8">
            <Logo to="/" />
            <nav aria-label="Navegación principal" className="hidden h-full items-center gap-6 text-sm md:flex">
              {enlaces.map((e) => (
                <NavLink key={e.to} to={e.to} end={e.end} className={({ isActive }) => t.enlace(isActive && !e.to.includes('#'))}>
                  {e.texto}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/login" className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold sm:px-4 ${t.botonContorno}`}>
              Iniciar sesión
            </Link>
            <Link to="/registro-estudiante" className="hidden whitespace-nowrap rounded-md bg-[#123A5F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C2A46] sm:inline-block">
              Registrarse
            </Link>
            <button
              type="button"
              onClick={() => setPanelEn(panelAbierto ? null : location.key)}
              aria-expanded={panelAbierto}
              aria-controls="menu-movil"
              aria-label={panelAbierto ? 'Cerrar menú' : 'Abrir menú'}
              className="flex h-10 w-10 items-center justify-center rounded-md text-[#123A5F] hover:bg-[#F5F7FA] md:hidden"
            >
              <IconoMenu abierto={panelAbierto} />
            </button>
          </div>
        </div>

        {panelAbierto && (
          <div id="menu-movil" className={`space-y-1 px-4 pb-4 pt-2 md:hidden ${t.panel}`}>
            {enlaces.map((e) => (
              <NavLink key={e.to} to={e.to} end={e.end} className={({ isActive }) => t.enlaceMovil(isActive && !e.to.includes('#'))}>
                {e.texto}
              </NavLink>
            ))}
            <hr className={`my-2 ${t.separador}`} />
            <Link to="/registro-estudiante" className="block rounded-md bg-[#123A5F] px-3 py-2.5 text-center text-[15px] font-semibold text-white hover:bg-[#0C2A46]">
              Crear cuenta de estudiante
            </Link>
          </div>
        )}
      </header>
    );
  }

  // ── CON SESIÓN: estudiante, empresa o admin ──
  const nombre = usuario.nombre ?? '';
  const nombreCorto = rol === 'ESTUDIANTE' ? (usuario.estudiante?.nombres ?? nombre).split(' ')[0] : nombre;
  const detalle =
    rol === 'EMPRESA' ? `Empresa · ${usuario.empresa?.sector ?? ''}` : rol === 'ESTUDIANTE' ? 'Estudiante' : 'Administrador';
  const rutaPerfil = rol === 'EMPRESA' ? '/empresa/perfil' : rol === 'ESTUDIANTE' ? '/estudiante/perfil' : null;

  return (
    <header ref={refHeader} className={`sticky top-0 z-40 ${t.header}`}>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex h-full min-w-0 items-center gap-6 xl:gap-8">
          <Logo to={RUTA_INICIO[rol] ?? '/'} claro={oscuro} />
          <nav aria-label="Navegación principal" className="hidden h-full items-center gap-5 text-sm lg:flex xl:gap-6">
            {enlaces.map((e) => (
              <NavLink key={e.to} to={e.to} end={e.end} className={({ isActive }) => t.enlace(isActive)}>
                {e.texto}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {conBuscador && <Buscador className="hidden w-[220px] xl:block" />}

          {/* Menú de la cuenta (escritorio) */}
          <div ref={refCuenta} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setCuentaEn(cuentaAbierta ? null : location.key)}
              aria-haspopup="menu"
              aria-expanded={cuentaAbierta}
              aria-label={`Cuenta de ${nombre}`}
              className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-2 ${oscuro ? 'hover:bg-white/10' : 'hover:bg-[#F5F7FA]'}`}
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${t.avatar}`}>{iniciales(nombre)}</span>
              <span className="hidden max-w-[160px] truncate text-sm font-semibold xl:inline">{nombreCorto}</span>
              <span aria-hidden="true" className={`text-[10px] ${t.textoSuave}`}>▼</span>
            </button>

            {cuentaAbierta && (
              <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-md border border-[#DCE3EA] bg-white py-2 text-[#16212B] shadow-lg">
                <div className="border-b border-[#DCE3EA] px-4 pb-3 pt-1">
                  <p className="truncate text-sm font-bold text-[#123A5F]">{nombre}</p>
                  <p className="truncate text-xs text-[#67757F]">{usuario.correo}</p>
                  <p className="mt-0.5 text-xs text-[#67757F]">{detalle}</p>
                </div>
                {rutaPerfil && (
                  <Link role="menuitem" to={rutaPerfil} className="block px-4 py-2 text-sm hover:bg-[#F5F7FA]">
                    {rol === 'EMPRESA' ? 'Perfil de empresa' : 'Mi perfil'}
                  </Link>
                )}
                <Link role="menuitem" to="/cambiar-password" className="block px-4 py-2 text-sm hover:bg-[#F5F7FA]">
                  Cambiar contraseña
                </Link>
                <button role="menuitem" type="button" onClick={cerrarSesion} className="block w-full px-4 py-2 text-left text-sm font-semibold text-[#B4322B] hover:bg-[#FBE9E7]">
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>

          {/* Siempre visible en escritorio */}
          <button
            type="button"
            onClick={cerrarSesion}
            className={`hidden whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold lg:inline-flex ${t.botonContorno}`}
          >
            Cerrar sesión
          </button>

          {/* Botón del menú en pantallas chicas */}
          <button
            type="button"
            onClick={() => setPanelEn(panelAbierto ? null : location.key)}
            aria-expanded={panelAbierto}
            aria-controls="menu-movil"
            aria-label={panelAbierto ? 'Cerrar menú' : 'Abrir menú'}
            className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-3 lg:hidden ${oscuro ? 'hover:bg-white/10' : 'hover:bg-[#F5F7FA]'}`}
          >
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${t.avatar}`}>{iniciales(nombre)}</span>
            <IconoMenu abierto={panelAbierto} />
          </button>
        </div>
      </div>

      {/* Panel del menú en pantallas chicas */}
      {panelAbierto && (
        <div id="menu-movil" className={`max-h-[calc(100vh-64px)] space-y-1 overflow-y-auto px-4 pb-4 pt-3 lg:hidden ${t.panel}`}>
          {conBuscador && <Buscador className="mb-2" alBuscar={() => setPanelEn(null)} />}
          {enlaces.map((e) => (
            <NavLink key={e.to} to={e.to} end={e.end} className={({ isActive }) => t.enlaceMovil(isActive)}>
              {e.texto}
            </NavLink>
          ))}
          <hr className={`my-2 ${t.separador}`} />
          <div className="flex items-center gap-3 px-3 py-2">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${t.avatar}`}>{iniciales(nombre)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{nombre}</p>
              <p className={`truncate text-xs ${t.textoSuave}`}>{usuario.correo}</p>
            </div>
          </div>
          <Link to="/cambiar-password" className={t.enlaceMovil(location.pathname === '/cambiar-password')}>
            Cambiar contraseña
          </Link>
          <button
            type="button"
            onClick={cerrarSesion}
            className={`mt-2 w-full rounded-md px-3 py-2.5 text-[15px] font-semibold ${oscuro ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-[#FBE9E7] text-[#B4322B] hover:bg-[#F6D5D1]'}`}
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </header>
  );
}
