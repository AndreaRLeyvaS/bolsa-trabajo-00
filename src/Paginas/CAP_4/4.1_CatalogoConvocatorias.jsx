// HU-4 · 4.1 Catálogo de convocatorias vigentes — GET /api/catalogo
// Los filtros viven en la URL (?carreras=...&modalidad=...): se pueden compartir y
// el botón "atrás" del navegador los conserva.
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { catalogoApi } from '../../api/catalogo.api';
import { useAuth } from '../../context/AuthContext';
import { useCatalogos } from '../../context/CatalogosContext';
import { useCarga } from '../../hooks/useCarga';
import { soles } from '../../utils/formato';
import {
  Pagina, Cargando, ErrorCarga, EstadoVacio, TarjetaConvocatoria, Paginacion, tarjeta, claseInput, botonPrimario,
} from '../../componentes/comunes';
import BotonGuardar from '../../componentes/BotonGuardar';

const etiqueta = 'text-[12px] leading-4 font-semibold uppercase tracking-[0.06em] text-[#16212B]';
const MAX_SUBV = 3000;

const leerLista = (params, clave) => (params.get(clave) ? params.get(clave).split(',') : []);

export default function CatalogoConvocatorias() {
  const { usuario, cargando: cargandoSesion } = useAuth();
  const { modalidades, jornadas, etiqueta: textoDe } = useCatalogos();
  const [params, setParams] = useSearchParams();
  const [avisoCarrera, setAvisoCarrera] = useState(null);
  const [verTodasCarreras, setVerTodasCarreras] = useState(false);
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false); // solo en pantallas chicas
  const [texto, setTexto] = useState(params.get('q') ?? '');
  const aplicado = useRef(false);

  const filtros = {
    q: params.get('q') ?? '',
    carreras: leerLista(params, 'carreras'),
    modalidad: leerLista(params, 'modalidad'),
    jornada: leerLista(params, 'jornada'),
    distritos: leerLista(params, 'distritos'),
    subvencionMin: Number(params.get('subvencionMin') ?? 0),
    orden: params.get('orden') ?? 'recientes',
    pagina: Number(params.get('pagina') ?? 1),
  };

  // Cambia uno o varios filtros y vuelve a la página 1
  const actualizar = (cambios, { conservarPagina = false } = {}) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(cambios)) {
      if (v === '' || v === 0 || v === null || (Array.isArray(v) && v.length === 0)) p.delete(k);
      else p.set(k, Array.isArray(v) ? v.join(',') : String(v));
    }
    if (!conservarPagina) p.delete('pagina');
    setParams(p);
  };

  // Filtro por defecto: la carrera del estudiante (informado y modificable)
  useEffect(() => {
    if (cargandoSesion || aplicado.current) return;
    aplicado.current = true;
    const carrera = usuario?.estudiante?.carrera;
    if (usuario?.rol === 'ESTUDIANTE' && carrera && !params.has('carreras')) {
      setAvisoCarrera(carrera);
      actualizar({ carreras: [carrera] }, { conservarPagina: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario, cargandoSesion]);

  // Búsqueda por texto con una pequeña espera
  useEffect(() => {
    const t = setTimeout(() => {
      if (texto.trim() !== filtros.q) actualizar({ q: texto.trim() });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto]);

  const clave = params.toString();
  const { datos, cargando, error, recargar } = useCarga(() => catalogoApi.buscar({ ...filtros, porPagina: 8 }), [clave]);

  const alternar = (lista, valor, campo) =>
    actualizar({ [campo]: lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor] });

  // Chips de filtros activos (cada uno se puede quitar)
  const activos = [
    ...(filtros.q ? [{ texto: `"${filtros.q}"`, quitar: () => { setTexto(''); actualizar({ q: '' }); } }] : []),
    ...filtros.carreras.map((c) => ({ texto: textoDe('carreras', c), quitar: () => alternar(filtros.carreras, c, 'carreras') })),
    ...filtros.modalidad.map((m) => ({ texto: textoDe('modalidades', m), quitar: () => alternar(filtros.modalidad, m, 'modalidad') })),
    ...filtros.jornada.map((j) => ({ texto: textoDe('jornadas', j), quitar: () => alternar(filtros.jornada, j, 'jornada') })),
    ...filtros.distritos.map((d) => ({ texto: d, quitar: () => alternar(filtros.distritos, d, 'distritos') })),
    ...(filtros.subvencionMin ? [{ texto: `Desde ${soles(filtros.subvencionMin)}`, quitar: () => actualizar({ subvencionMin: 0 }) }] : []),
  ];

  const limpiar = () => {
    setTexto('');
    setAvisoCarrera(null);
    setParams(new URLSearchParams(filtros.orden !== 'recientes' ? { orden: filtros.orden } : {}));
  };

  const facetas = datos?.facetas;
  const carrerasVisibles = facetas ? (verTodasCarreras ? facetas.carreras : facetas.carreras.slice(0, 5)) : [];

  const irAPagina = (p) => {
    actualizar({ pagina: p > 1 ? p : '' }, { conservarPagina: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Pagina>
      {/* En celular los filtros se abren con este botón */}
      <button
        type="button"
        onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}
        aria-expanded={filtrosAbiertos}
        aria-controls="panel-filtros"
        className={`${tarjeta} mb-4 flex w-full items-center justify-between px-4 py-3 text-[15px] font-semibold text-[#123A5F] lg:hidden`}
      >
        <span>Filtros{activos.length > 0 ? ` (${activos.length})` : ''}</span>
        <span aria-hidden="true" className="text-xs">{filtrosAbiertos ? '▲' : '▼'}</span>
      </button>

      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* ===== FILTROS ===== */}
        <aside id="panel-filtros" className={`${tarjeta} ${filtrosAbiertos ? 'block' : 'hidden'} lg:block w-full lg:w-[295px] shrink-0 px-4 pt-4 pb-5`}>
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] leading-7 font-semibold text-[#123A5F]">Filtros</h2>
            {activos.length > 0 && <button onClick={limpiar} className="text-[13px] font-semibold text-[#123A5F] hover:underline">Limpiar todo</button>}
          </div>

          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar puesto o empresa" aria-label="Buscar puesto o empresa" className={`${claseInput()} mt-4`} />

          <h3 className={`${etiqueta} mt-4`}>Carrera</h3>
          {avisoCarrera && filtros.carreras.includes(avisoCarrera) && (
            <div className="mt-2 bg-[#E6EEF5] rounded-md px-3 py-2.5 flex gap-2 text-[13px] leading-[18px] text-[#123A5F]">
              <span className="font-bold">i</span>
              <p>Preseleccionamos {textoDe('carreras', avisoCarrera)}, tu carrera. Puedes quitarla o agregar otras.</p>
            </div>
          )}
          <div className="mt-2.5 space-y-2">
            {carrerasVisibles.map((c) => (
              <label key={c.valor} className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2.5">
                  <input type="checkbox" checked={filtros.carreras.includes(c.valor)} onChange={() => alternar(filtros.carreras, c.valor, 'carreras')} className="w-[17px] h-[17px] accent-[#123A5F]" />
                  <span className="text-[14px] text-[#16212B]">{c.etiqueta}</span>
                </span>
                <span className="text-[13px] text-[#67757F] tabular-nums">{c.total}</span>
              </label>
            ))}
          </div>
          {facetas && facetas.carreras.length > 5 && (
            <button onClick={() => setVerTodasCarreras(!verTodasCarreras)} className="mt-2 text-[13px] font-semibold text-[#123A5F] hover:underline">
              {verTodasCarreras ? 'Ver menos' : `Ver las ${facetas.carreras.length} carreras`}
            </button>
          )}

          <hr className="my-4 border-[#DCE3EA]" />

          <h3 className={etiqueta}>Modalidad</h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {modalidades.map((m) => {
              const on = filtros.modalidad.includes(m.valor);
              return (
                <button key={m.valor} aria-pressed={on} onClick={() => alternar(filtros.modalidad, m.valor, 'modalidad')}
                  className={`h-[30px] px-2.5 rounded text-[13px] font-semibold ${on ? 'bg-[#E6EEF5] text-[#123A5F]' : 'border border-[#DCE3EA] text-[#16212B]'}`}>
                  {m.etiqueta}
                </button>
              );
            })}
          </div>

          <h3 className={`${etiqueta} mt-4`}>Jornada</h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {jornadas.map((j) => {
              const on = filtros.jornada.includes(j.valor);
              return (
                <button key={j.valor} aria-pressed={on} onClick={() => alternar(filtros.jornada, j.valor, 'jornada')}
                  className={`h-[30px] px-2.5 rounded text-[13px] font-semibold ${on ? 'bg-[#E6EEF5] text-[#123A5F]' : 'border border-[#DCE3EA] text-[#16212B]'}`}>
                  {j.etiqueta}
                </button>
              );
            })}
          </div>

          <h3 className={`${etiqueta} mt-4`}>Distrito</h3>
          <div className="mt-2.5 space-y-1.5 max-h-40 overflow-y-auto">
            {(facetas?.distritos ?? []).map((d) => (
              <label key={d} className="flex items-center gap-2.5 text-[14px] cursor-pointer">
                <input type="checkbox" checked={filtros.distritos.includes(d)} onChange={() => alternar(filtros.distritos, d, 'distritos')} className="w-[17px] h-[17px] accent-[#123A5F]" />
                {d}
              </label>
            ))}
          </div>

          <h3 className={`${etiqueta} mt-4`}>Subvención mínima</h3>
          <input
            type="range"
            min={0}
            max={MAX_SUBV}
            step={100}
            value={filtros.subvencionMin}
            onChange={(e) => actualizar({ subvencionMin: Number(e.target.value) })}
            className="mt-3 w-full accent-[#123A5F]"
            aria-label="Subvención mínima"
          />
          <p className="mt-1 text-[13px] text-[#67757F]">{filtros.subvencionMin ? `Desde ${soles(filtros.subvencionMin)}` : 'Cualquier monto'}</p>

          <button
            type="button"
            onClick={() => {
              setFiltrosAbiertos(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`${botonPrimario} mt-5 w-full lg:hidden`}
          >
            Ver {datos ? datos.total : ''} {datos?.total === 1 ? 'resultado' : 'resultados'}
          </button>
        </aside>

        {/* ===== RESULTADOS ===== */}
        <section className="flex-1 min-w-0 w-full">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[28px] leading-9 font-bold text-[#123A5F]">Convocatorias vigentes</h1>
              <p className="mt-1 text-[15px] text-[#67757F]">{datos ? `${datos.total} ${datos.total === 1 ? 'resultado' : 'resultados'}` : ' '}</p>
            </div>
            <label className="flex items-center gap-3 text-[14px] text-[#67757F]">
              <span className="whitespace-nowrap">Ordenar por</span>
              <select value={filtros.orden} onChange={(e) => actualizar({ orden: e.target.value === 'recientes' ? '' : e.target.value })} className={`${claseInput()} w-[190px] font-semibold`}>
                <option value="recientes">Más recientes</option>
                <option value="cierre">Cierre más próximo</option>
                <option value="subvencion">Mayor subvención</option>
              </select>
            </label>
          </div>

          {activos.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {activos.map((a) => (
                <span key={a.texto} className="h-8 pl-2.5 pr-1.5 rounded bg-[#E6EEF5] text-[13px] font-semibold text-[#123A5F] flex items-center gap-1.5">
                  {a.texto}
                  <button onClick={a.quitar} aria-label={`Quitar ${a.texto}`} className="px-1 hover:text-[#B4322B]">✕</button>
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 space-y-3">
            {cargando && <Cargando texto="Buscando convocatorias..." />}
            {error && <ErrorCarga error={error} alReintentar={recargar} />}
            {datos && !cargando && datos.items.length === 0 && (
              <EstadoVacio
                titulo="No encontramos convocatorias con esos filtros"
                texto="Prueba quitando algún filtro o buscando con otras palabras."
                accion={activos.length > 0 && <button onClick={limpiar} className={botonPrimario}>Limpiar filtros</button>}
              />
            )}
            {datos && !cargando && datos.items.map((c) => <TarjetaConvocatoria key={c.id} conv={c} accion={<BotonGuardar conv={c} />} />)}
          </div>

          {datos && !cargando && (
            <Paginacion pagina={datos.pagina} totalPaginas={datos.totalPaginas} alCambiar={irAPagina} />
          )}
        </section>
      </div>
    </Pagina>
  );
}
