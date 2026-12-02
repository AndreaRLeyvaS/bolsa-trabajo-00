// HU-5 · 5.4 Detalle de mi postulación con su historial y opción de retiro
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { postulacionApi } from '../../api/postulacion.api';
import { useCarga } from '../../hooks/useCarga';
import { soles, fecha, fechaHora } from '../../utils/formato';
import HistorialPostulacion from '../../componentes/HistorialPostulacion';
import {
  Pagina, Cargando, ErrorCarga, EtiquetaEstado, DialogoConfirmacion, Avatar, tarjeta, botonPeligro, useAviso,
} from '../../componentes/comunes';

export default function DetallePostulacion() {
  const { id } = useParams();
  const avisar = useAviso();
  const { datos: p, cargando, error, setDatos } = useCarga(() => postulacionApi.detalle(id), [id]);
  const [confirmar, setConfirmar] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const retirar = async () => {
    setProcesando(true);
    try {
      setDatos(await postulacionApi.retirar(id));
      avisar('Retiraste tu postulación.');
      setConfirmar(false);
    } catch (err) {
      avisar(err.message, 'error');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Pagina ancho="max-w-[960px]">
      <Link to="/postulaciones" className="text-[13px] font-semibold text-[#123A5F] hover:underline">← Mis postulaciones</Link>
      {cargando && <Cargando />}
      {error && <div className="mt-4"><ErrorCarga error={error} /></div>}
      {p && (
        <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <section className={`${tarjeta} p-6 flex gap-4`}>
              <Avatar nombre={p.convocatoria.empresa.razonSocial} url={p.convocatoria.empresa.logoUrl} tamano={56} />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <Link to={`/convocatorias/${p.convocatoria.id}`} className="text-[22px] font-bold text-[#123A5F] hover:underline">{p.convocatoria.puesto}</Link>
                  <EtiquetaEstado estado={p.estado} />
                </div>
                <p className="text-[15px] text-[#16212B]">{p.convocatoria.empresa.razonSocial}</p>
                <p className="text-[13px] text-[#67757F]">{p.convocatoria.modalidadNombre} · {p.convocatoria.distrito} · {soles(p.convocatoria.subvencion)} · Cierra {fecha(p.convocatoria.fechaCierre)}</p>
              </div>
            </section>
            <section className={`${tarjeta} p-6`}>
              <h2 className="text-[16px] font-semibold text-[#123A5F]">Tu mensaje al reclutador</h2>
              <p className="mt-2 text-[15px] text-[#16212B] whitespace-pre-line">{p.mensaje || <span className="text-[#67757F]">No enviaste mensaje.</span>}</p>
            </section>
            <section className={`${tarjeta} p-6`}>
              <h2 className="text-[16px] font-semibold text-[#123A5F]">Historial de la postulación</h2>
              <HistorialPostulacion historial={p.historial} />
            </section>
          </div>
          <aside className={`${tarjeta} p-5 h-fit`}>
            <p className="text-[13px] text-[#67757F]">Postulaste el {fechaHora(p.creadoEn)}</p>
            {p.puedeRetirar ? (
              <>
                <p className="mt-3 text-[14px] text-[#16212B]">¿Ya no te interesa? Puedes retirar tu postulación mientras esté recibida o en revisión.</p>
                <button onClick={() => setConfirmar(true)} className={`${botonPeligro} mt-3 w-full`}>Retirar postulación</button>
              </>
            ) : (
              <p className="mt-3 text-[14px] text-[#67757F]">Esta postulación ya no se puede retirar.</p>
            )}
          </aside>
        </div>
      )}
      <DialogoConfirmacion
        abierto={confirmar}
        titulo="¿Retirar tu postulación?"
        mensaje="La empresa dejará de considerarte para esta convocatoria y no podrás volver a postular a ella."
        textoConfirmar="Retirar"
        peligro
        procesando={procesando}
        alConfirmar={retirar}
        alCancelar={() => setConfirmar(false)}
      />
    </Pagina>
  );
}
