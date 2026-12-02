// HU-5 · 5.5 Bandeja de postulantes de una convocatoria
// Ruta: /empresa/convocatorias/:id/postulantes — GET /api/convocatorias/:id/postulaciones
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { postulacionApi } from '../../api/postulacion.api';
import { useCarga } from '../../hooks/useCarga';
import { fecha } from '../../utils/formato';
import {
  Pagina, Cargando, ErrorCarga, EstadoVacio, EtiquetaEstado, DialogoConfirmacion, Avatar, tarjeta, claseInput, botonPrimario, useAviso,
} from '../../componentes/comunes';

const ESTADOS = [
  ['RECIBIDA', 'Recibida'], ['EN_REVISION', 'En revisión'], ['ACEPTADA', 'Aceptada'], ['DESCARTADA', 'Descartada'],
];
const PESTANAS = [['', 'Todos'], ...ESTADOS, ['RETIRADA', 'Retiradas']];

export default function BandejaPostulantes() {
  const { id } = useParams();
  const avisar = useAviso();
  const [estado, setEstado] = useState('');
  const [orden, setOrden] = useState('recientes');
  const [texto, setTexto] = useState('');
  const [q, setQ] = useState('');
  const [seleccion, setSeleccion] = useState([]);
  const [estadoLote, setEstadoLote] = useState('');
  const [confirmarLote, setConfirmarLote] = useState(false);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setQ(texto.trim()), 350);
    return () => clearTimeout(t);
  }, [texto]);

  const { datos, cargando, error, recargar } = useCarga(() => postulacionApi.bandeja(id, { estado, q, orden }), [id, estado, q, orden]);

  useEffect(() => setSeleccion([]), [datos]);

  const seleccionables = datos ? datos.items.filter((p) => p.estado !== 'RETIRADA').map((p) => p.id) : [];
  const todos = seleccionables.length > 0 && seleccion.length === seleccionables.length;
  const alternar = (pid) => setSeleccion((s) => (s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]));

  const cambiarUno = async (p, nuevo) => {
    try {
      await postulacionApi.cambiarEstado(p.id, nuevo);
      avisar(`${p.estudiante.nombre}: ${ESTADOS.find(([v]) => v === nuevo)[1].toLowerCase()}.`);
      recargar();
    } catch (err) {
      avisar(err.message, 'error');
    }
  };

  const aplicarLote = async () => {
    setProcesando(true);
    try {
      const r = await postulacionApi.cambiarEstadoLote(seleccion, estadoLote);
      avisar(`${r.actualizadas} postulaciones actualizadas${r.omitidas ? ` (${r.omitidas} sin cambios)` : ''}.`);
      setConfirmarLote(false);
      setEstadoLote('');
      recargar();
    } catch (err) {
      avisar(err.message, 'error');
    } finally {
      setProcesando(false);
    }
  };

  const c = datos?.convocatoria;
  const total = datos ? Object.values(datos.conteo).reduce((a, b) => a + b, 0) : 0;

  return (
    <Pagina>
      <Link to="/empresa/convocatorias" className="text-[13px] font-semibold text-[#123A5F] hover:underline">← Mis convocatorias</Link>
      {error && <div className="mt-4"><ErrorCarga error={error} alReintentar={recargar} /></div>}
      {!datos && cargando && <Cargando />}
      {datos && (
        <>
          <div className="mt-3 mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[28px] leading-9 font-bold text-[#123A5F]">Postulantes · {c.puesto}</h1>
              <p className="mt-1 text-[15px] text-[#67757F] flex items-center gap-2">
                <EtiquetaEstado estado={c.estado} /> Cierra {fecha(c.fechaCierre)} · {total} postulaciones
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4" role="tablist">
            {PESTANAS.map(([valor, txt]) => (
              <button key={valor} role="tab" aria-selected={estado === valor} onClick={() => setEstado(valor)}
                className={`h-9 px-3 rounded-md text-[13px] font-semibold border ${estado === valor ? 'bg-[#123A5F] border-[#123A5F] text-white' : 'bg-white border-[#DCE3EA] text-[#16212B]'}`}>
                {txt} <span className="opacity-70 tabular-nums">{valor ? datos.conteo[valor] : total}</span>
              </button>
            ))}
          </div>

          <div className={`${tarjeta} p-3 mb-3 flex flex-wrap items-center gap-3`}>
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar por nombre" aria-label="Buscar por nombre" className={`${claseInput()} max-w-xs`} />
            <select value={orden} onChange={(e) => setOrden(e.target.value)} className={`${claseInput()} max-w-[200px]`} aria-label="Ordenar">
              <option value="recientes">Más recientes</option>
              <option value="antiguas">Más antiguas</option>
              <option value="ciclo">Mayor ciclo</option>
              <option value="nombre">Apellido (A-Z)</option>
            </select>
            <div className="ml-auto flex items-center gap-2">
              <span className="whitespace-nowrap text-[13px] text-[#67757F]">{seleccion.length} {seleccion.length === 1 ? 'seleccionada' : 'seleccionadas'}</span>
              <select value={estadoLote} onChange={(e) => setEstadoLote(e.target.value)} disabled={!seleccion.length} className={`${claseInput()} w-[170px]`} aria-label="Nuevo estado para la selección">
                <option value="">Cambiar estado a...</option>
                {ESTADOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
              <button disabled={!seleccion.length || !estadoLote} onClick={() => setConfirmarLote(true)} className={botonPrimario}>Aplicar</button>
            </div>
          </div>

          {datos.items.length === 0 ? (
            <EstadoVacio
              titulo={estado || q ? 'Nadie coincide con estos filtros' : 'Aún no hay postulantes'}
              texto={estado || q ? 'Prueba con otro estado o búsqueda.' : 'Cuando los estudiantes postulen aparecerán aquí.'}
            />
          ) : (
            <div className={`${tarjeta} overflow-x-auto`}>
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#F7F9FB] text-[12px] uppercase tracking-[0.06em] text-[#67757F]">
                  <tr>
                    <th className="pl-4 py-3 w-8">
                      <input type="checkbox" checked={todos} onChange={() => setSeleccion(todos ? [] : seleccionables)} aria-label="Seleccionar todos" className="accent-[#123A5F]" />
                    </th>
                    <th className="px-3 py-3 font-semibold">Postulante</th>
                    <th className="px-3 py-3 font-semibold">Coincidencias</th>
                    <th className="px-3 py-3 font-semibold">Postuló</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3EA]">
                  {datos.items.map((p) => (
                    <tr key={p.id} className={seleccion.includes(p.id) ? 'bg-[#F5F8FB]' : ''}>
                      <td className="pl-4 py-3">
                        <input type="checkbox" disabled={p.estado === 'RETIRADA'} checked={seleccion.includes(p.id)} onChange={() => alternar(p.id)} aria-label={`Seleccionar a ${p.estudiante.nombre}`} className="accent-[#123A5F]" />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar nombre={p.estudiante.nombre} url={p.estudiante.fotoUrl} tamano={36} redondo />
                          <div>
                            <Link to={`/empresa/postulaciones/${p.id}`} className="font-semibold text-[#123A5F] hover:underline">{p.estudiante.nombre}</Link>
                            <p className="text-[13px] text-[#67757F]">{p.estudiante.carreraNombre} · Ciclo {p.estudiante.ciclo}{p.totalNotas ? ` · ${p.totalNotas} nota(s)` : ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[13px]">
                        {p.estudiante.coincidencias.length ? p.estudiante.coincidencias.join(', ') : <span className="text-[#67757F]">—</span>}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">{fecha(p.creadoEn)}</td>
                      <td className="px-4 py-3">
                        {p.estado === 'RETIRADA' ? (
                          <EtiquetaEstado estado="RETIRADA" />
                        ) : (
                          <select value={p.estado} onChange={(e) => cambiarUno(p, e.target.value)} className="h-8 rounded border border-[#DCE3EA] bg-white px-2 text-[13px]" aria-label={`Estado de ${p.estudiante.nombre}`}>
                            {ESTADOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <DialogoConfirmacion
        abierto={confirmarLote}
        titulo="¿Cambiar el estado en lote?"
        mensaje={`Se marcarán ${seleccion.length} postulaciones como "${ESTADOS.find(([v]) => v === estadoLote)?.[1] ?? ''}". El estudiante verá el cambio.`}
        textoConfirmar="Aplicar"
        procesando={procesando}
        alConfirmar={aplicarLote}
        alCancelar={() => setConfirmarLote(false)}
      />
    </Pagina>
  );
}
