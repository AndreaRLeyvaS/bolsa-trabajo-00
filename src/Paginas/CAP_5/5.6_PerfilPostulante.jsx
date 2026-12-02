// HU-5 · 5.6 Perfil del postulante, cambio de estado y notas internas (rol: EMPRESA)
// Ruta: /empresa/postulaciones/:id — GET /api/postulaciones/:id
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { postulacionApi } from '../../api/postulacion.api';
import { useCarga } from '../../hooks/useCarga';
import { fechaHora } from '../../utils/formato';
import {
  Pagina, Cargando, ErrorCarga, EtiquetaEstado, Campo, claseInput, tarjeta, botonPrimario, useAviso,
} from '../../componentes/comunes';
import PerfilEstudiante from '../../componentes/PerfilEstudiante';
import HistorialPostulacion from '../../componentes/HistorialPostulacion';

const ESTADOS = [['RECIBIDA', 'Recibida'], ['EN_REVISION', 'En revisión'], ['ACEPTADA', 'Aceptada'], ['DESCARTADA', 'Descartada']];

export default function PerfilPostulante() {
  const { id } = useParams();
  const avisar = useAviso();
  const { datos: p, cargando, error, recargar } = useCarga(() => postulacionApi.detalle(id), [id]);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [comentario, setComentario] = useState('');
  const [nota, setNota] = useState('');
  const [errorNota, setErrorNota] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const cambiarEstado = async () => {
    setOcupado(true);
    try {
      await postulacionApi.cambiarEstado(id, nuevoEstado, comentario.trim() || null);
      avisar('Estado actualizado.');
      setNuevoEstado('');
      setComentario('');
      recargar();
    } catch (err) {
      avisar(err.message, 'error');
    } finally {
      setOcupado(false);
    }
  };

  const guardarNota = async (e) => {
    e.preventDefault();
    if (nota.trim().length < 3) {
      setErrorNota('Escribe al menos 3 caracteres.');
      return;
    }
    setOcupado(true);
    try {
      await postulacionApi.agregarNota(id, nota.trim());
      avisar('Nota guardada.');
      setNota('');
      recargar();
    } catch (err) {
      setErrorNota(err.errores?.texto ?? '');
      avisar(err.message, 'error');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Pagina>
      {p && (
        <Link to={`/empresa/convocatorias/${p.convocatoria.id}/postulantes`} className="text-[13px] font-semibold text-[#123A5F] hover:underline">
          ← Postulantes de {p.convocatoria.puesto}
        </Link>
      )}
      {cargando && !p && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {p && (
        <div className="mt-4 space-y-5">
          <section className={`${tarjeta} p-5 flex flex-wrap items-center justify-between gap-4`}>
            <div>
              <p className="text-[13px] text-[#67757F]">Postulación a {p.convocatoria.puesto} · {fechaHora(p.creadoEn)}</p>
              <p className="mt-1 flex items-center gap-2 text-[15px]">Estado actual: <EtiquetaEstado estado={p.estado} /></p>
            </div>
            {p.estado !== 'RETIRADA' && (
              <div className="flex flex-wrap items-end gap-2">
                <select value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)} className={`${claseInput()} w-[170px]`} aria-label="Nuevo estado">
                  <option value="">Cambiar a...</option>
                  {ESTADOS.filter(([v]) => v !== p.estado).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
                <input value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={300} placeholder="Comentario para el estudiante (opcional)" className={`${claseInput()} w-[280px]`} aria-label="Comentario" />
                <button onClick={cambiarEstado} disabled={!nuevoEstado || ocupado} className={botonPrimario}>Guardar</button>
              </div>
            )}
          </section>

          {p.mensaje && (
            <section className={`${tarjeta} p-5`}>
              <h2 className="text-[16px] font-semibold text-[#123A5F]">Mensaje del postulante</h2>
              <p className="mt-2 text-[15px] text-[#16212B] whitespace-pre-line">{p.mensaje}</p>
            </section>
          )}

          <PerfilEstudiante perfil={p.estudiante} />

          <div className="grid gap-5 lg:grid-cols-2">
            <section className={`${tarjeta} p-5`}>
              <h2 className="text-[16px] font-semibold text-[#123A5F]">Notas internas</h2>
              <p className="text-[13px] text-[#67757F]">Solo las ve tu empresa. El estudiante no tiene acceso.</p>
              <form onSubmit={guardarNota} noValidate className="mt-3 space-y-2">
                <Campo id="nota" error={errorNota}>
                  <textarea id="nota" rows={3} value={nota} onChange={(e) => { setNota(e.target.value); setErrorNota(''); }} maxLength={600} placeholder="Ej. Buena entrevista, coordinar segunda reunión." className={`${claseInput(errorNota)} h-auto py-2`} />
                </Campo>
                <button type="submit" disabled={ocupado} className={botonPrimario}>Agregar nota</button>
              </form>
              {p.notas.length === 0 ? (
                <p className="mt-4 text-sm text-[#67757F]">Aún no hay notas.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {p.notas.map((n) => (
                    <li key={n.id} className="rounded-md bg-[#F7F9FB] p-3">
                      <p className="text-[14px] text-[#16212B] whitespace-pre-line">{n.texto}</p>
                      <p className="mt-1 text-[12px] text-[#67757F]">{fechaHora(n.creadoEn)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className={`${tarjeta} p-5`}>
              <h2 className="text-[16px] font-semibold text-[#123A5F]">Historial</h2>
              <HistorialPostulacion historial={p.historial} />
            </section>
          </div>
        </div>
      )}
    </Pagina>
  );
}
