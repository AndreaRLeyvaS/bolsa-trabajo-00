// Componentes comunes del grupo: se implementan UNA vez y los usan todas las historias.
// (Requisito del enunciado: encabezado, tarjetas de convocatoria, etiquetas de estado
// y diálogos de confirmación en un módulo compartido.)
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { iniciales, soles, fecha, textoCierre } from '../../utils/formato';

// ── Estilos base reutilizables ──
export const tarjeta = 'bg-white border border-[#DCE3EA] rounded-md shadow-[0_1px_2px_rgba(18,58,95,0.06)]';
export const etiquetaCampo = 'block text-[12px] leading-4 font-semibold uppercase tracking-[0.06em] text-[#16212B] mb-1.5';
export const botonPrimario =
  'inline-flex items-center justify-center gap-2 h-10 px-5 rounded-md bg-[#123A5F] text-white text-sm font-semibold hover:bg-[#0C2A46] disabled:opacity-60 disabled:cursor-not-allowed transition';
export const botonSecundario =
  'inline-flex items-center justify-center gap-2 h-10 px-5 rounded-md border border-[#DCE3EA] bg-white text-[#123A5F] text-sm font-semibold hover:bg-[#F5F7FA] disabled:opacity-60 transition';
export const botonPeligro =
  'inline-flex items-center justify-center gap-2 h-10 px-5 rounded-md bg-[#B4322B] text-white text-sm font-semibold hover:bg-[#962922] disabled:opacity-60 transition';
export const claseInput = (error) =>
  `w-full h-10 px-3 border rounded-md bg-white text-sm text-[#16212B] focus:outline-none ${
    error ? 'border-[#B4322B]' : 'border-[#DCE3EA] focus:border-[#123A5F]'
  }`;

// ── Campo de formulario con su error al lado ──
export function Campo({ id, etiqueta, error, ayuda, children, className = '' }) {
  return (
    <div className={className}>
      {etiqueta && (
        <label htmlFor={id} className={etiquetaCampo}>
          {etiqueta}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1 text-xs text-[#B4322B]">{error}</p>
      ) : (
        ayuda && <p className="mt-1 text-xs text-[#67757F]">{ayuda}</p>
      )}
    </div>
  );
}

// ── Etiqueta de estado (convocatorias y postulaciones) ──
const COLORES_ESTADO = {
  BORRADOR: 'bg-[#EEF1F4] text-[#4A5763]',
  PUBLICADA: 'bg-[#E3F2EA] text-[#2F7D4F]',
  CERRADA: 'bg-[#EEF1F4] text-[#67757F]',
  RECIBIDA: 'bg-[#E6EEF5] text-[#123A5F]',
  EN_REVISION: 'bg-[#F8EFDE] text-[#B7791F]',
  ACEPTADA: 'bg-[#E3F2EA] text-[#2F7D4F]',
  DESCARTADA: 'bg-[#FBE9E7] text-[#B4322B]',
  RETIRADA: 'bg-[#EEF1F4] text-[#67757F]',
};
const TEXTO_ESTADO = {
  BORRADOR: 'Borrador', PUBLICADA: 'Publicada', CERRADA: 'Cerrada', RECIBIDA: 'Recibida',
  EN_REVISION: 'En revisión', ACEPTADA: 'Aceptada', DESCARTADA: 'Descartada', RETIRADA: 'Retirada',
};
export function EtiquetaEstado({ estado, texto }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-[12px] font-semibold whitespace-nowrap ${COLORES_ESTADO[estado] ?? 'bg-[#EEF1F4] text-[#4A5763]'}`}>
      {texto ?? TEXTO_ESTADO[estado] ?? estado}
    </span>
  );
}

// ── Cargando / error de carga / estado vacío ──
export function Cargando({ texto = 'Cargando...' }) {
  return (
    <div className="py-16 flex flex-col items-center gap-3 text-sm text-[#67757F]" role="status">
      <span className="h-6 w-6 rounded-full border-2 border-[#DCE3EA] border-t-[#123A5F] animate-spin" />
      {texto}
    </div>
  );
}

export function ErrorCarga({ error, alReintentar }) {
  return (
    <div className={`${tarjeta} p-8 text-center`}>
      <p className="text-[15px] font-semibold text-[#B4322B]">No se pudo cargar la información</p>
      <p className="mt-1 text-sm text-[#67757F]">{error?.message}</p>
      {alReintentar && (
        <button onClick={alReintentar} className={`${botonSecundario} mt-4`}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EstadoVacio({ titulo, texto, accion }) {
  return (
    <div className={`${tarjeta} px-6 py-12 text-center`}>
      <div className="mx-auto h-12 w-12 rounded-full bg-[#E6EEF5] flex items-center justify-center text-[#123A5F]" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7h18v13H3z" />
          <path d="M3 7l2-4h14l2 4" />
          <path d="M9 12h6" />
        </svg>
      </div>
      <p className="mt-4 text-[16px] font-semibold text-[#123A5F]">{titulo}</p>
      {texto && <p className="mt-1 text-sm text-[#67757F] max-w-md mx-auto">{texto}</p>}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}

// ── Diálogo de confirmación (toda acción destructiva lo usa) ──
export function DialogoConfirmacion({ abierto, titulo, mensaje, textoConfirmar = 'Confirmar', peligro = false, procesando = false, alConfirmar, alCancelar, children }) {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="dialogo-titulo">
      <div className={`${tarjeta} w-full max-w-md p-6`}>
        <h2 id="dialogo-titulo" className="text-[18px] font-semibold text-[#123A5F]">{titulo}</h2>
        {mensaje && <p className="mt-2 text-sm text-[#16212B]">{mensaje}</p>}
        {children}
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={alCancelar} disabled={procesando} className={botonSecundario}>
            Cancelar
          </button>
          <button onClick={alConfirmar} disabled={procesando} className={peligro ? botonPeligro : botonPrimario}>
            {procesando ? 'Procesando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Avisos: toda operación de escritura notifica su resultado ──
const AvisosContext = createContext(() => {});

export function AvisosProvider({ children }) {
  const [avisos, setAvisos] = useState([]);
  const avisar = useCallback((texto, tipo = 'exito') => {
    const id = Date.now() + Math.random();
    setAvisos((a) => [...a, { id, texto, tipo }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <AvisosContext.Provider value={avisar}>
      {children}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2" aria-live="polite">
        {avisos.map((a) => (
          <div
            key={a.id}
            className={`min-w-[260px] max-w-sm rounded-md px-4 py-3 text-sm font-medium shadow-lg text-white ${
              a.tipo === 'error' ? 'bg-[#B4322B]' : 'bg-[#2F7D4F]'
            }`}
          >
            {a.texto}
          </div>
        ))}
      </div>
    </AvisosContext.Provider>
  );
}

// avisar('Guardado') o avisar('No se pudo guardar', 'error')
// eslint-disable-next-line react-refresh/only-export-components
export const useAviso = () => useContext(AvisosContext);

// ── Logo o iniciales ──
export function Avatar({ nombre, url, tamano = 40, redondo = false }) {
  const estilo = { width: tamano, height: tamano };
  const forma = redondo ? 'rounded-full' : 'rounded-md';
  if (url) return <img src={url} alt={nombre} style={estilo} className={`${forma} object-cover shrink-0`} />;
  return (
    <div style={estilo} className={`${forma} shrink-0 bg-[#E6EEF5] text-[#123A5F] text-[13px] font-bold flex items-center justify-center`}>
      {iniciales(nombre)}
    </div>
  );
}

// ── Tarjeta de convocatoria (catálogo, guardadas, ficha de empresa, inicio) ──
export function TarjetaConvocatoria({ conv, accion }) {
  const pronto = conv.vigente && conv.diasParaCierre <= 5;
  return (
    <article className={`${tarjeta} px-5 py-4 flex gap-4`}>
      <Avatar nombre={conv.empresa?.razonSocial} url={conv.empresa?.logoUrl} />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link to={`/convocatorias/${conv.id}`} className="text-[16px] leading-6 font-semibold text-[#123A5F] hover:underline">
            {conv.puesto}
          </Link>
          {pronto && (
            <span className="bg-[#F8EFDE] text-[#B7791F] text-[12px] font-semibold px-2 py-0.5 rounded">{textoCierre(conv.diasParaCierre)}</span>
          )}
          {!conv.vigente && <EtiquetaEstado estado="CERRADA" texto="Ya no recibe postulaciones" />}
          {conv.postulacion && <EtiquetaEstado estado={conv.postulacion.estado} texto="Ya postulaste" />}
        </div>
        <p className="text-[15px] leading-[22px] text-[#16212B] mt-0.5">
          {conv.empresa?.razonSocial} · {conv.empresa?.sector}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-2 mt-1">
          <p className="text-[14px] leading-5 text-[#67757F]">
            {conv.carrerasNombres?.slice(0, 2).join(', ')}
            {conv.carrerasNombres?.length > 2 ? ` +${conv.carrerasNombres.length - 2}` : ''} · {conv.modalidadNombre} · {conv.jornadaNombre} · {conv.distrito}
          </p>
          <p className="text-[14px] text-[#67757F] whitespace-nowrap">
            <span className="text-[18px] font-bold text-[#16212B] tabular-nums mr-3">{soles(conv.subvencion)}</span>
            Cierra {fecha(conv.fechaCierre)}
          </p>
        </div>
      </div>
      {accion && <div className="shrink-0 self-start">{accion}</div>}
    </article>
  );
}

// ── Paginación ──
export function Paginacion({ pagina, totalPaginas, alCambiar }) {
  if (totalPaginas <= 1) return null;
  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPaginas || Math.abs(p - pagina) <= 1,
  );
  return (
    <nav className="flex items-center justify-center gap-1.5 mt-6" aria-label="Paginación">
      <button disabled={pagina === 1} onClick={() => alCambiar(pagina - 1)} className="h-9 px-3 rounded border border-[#DCE3EA] bg-white text-sm disabled:opacity-40">
        Anterior
      </button>
      {paginas.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - paginas[i - 1] > 1 && <span className="text-[#67757F]">…</span>}
          <button
            onClick={() => alCambiar(p)}
            aria-current={p === pagina ? 'page' : undefined}
            className={`h-9 min-w-9 px-2 rounded text-sm font-semibold ${p === pagina ? 'bg-[#123A5F] text-white' : 'border border-[#DCE3EA] bg-white text-[#16212B]'}`}
          >
            {p}
          </button>
        </span>
      ))}
      <button disabled={pagina === totalPaginas} onClick={() => alCambiar(pagina + 1)} className="h-9 px-3 rounded border border-[#DCE3EA] bg-white text-sm disabled:opacity-40">
        Siguiente
      </button>
    </nav>
  );
}

// ── Título de página (también pone el título de la pestaña del navegador) ──
export function TituloPagina({ titulo, subtitulo, acciones }) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof titulo === 'string') document.title = `${titulo} · PrácticaLima`;
  }, [titulo, pathname]);
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-[28px] leading-9 font-bold text-[#123A5F]">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-[15px] text-[#67757F]">{subtitulo}</p>}
      </div>
      {acciones && <div className="flex flex-wrap gap-3">{acciones}</div>}
    </div>
  );
}

export function Pagina({ children, ancho = 'max-w-[1200px]' }) {
  return (
    <div className="bg-[#F7F9FB] min-h-[calc(100vh-64px)] text-[#16212B]">
      <div className={`${ancho} mx-auto px-4 sm:px-6 py-8`}>{children}</div>
    </div>
  );
}
