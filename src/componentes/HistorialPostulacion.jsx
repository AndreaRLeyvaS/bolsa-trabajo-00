// HU-5 · Línea de tiempo con los cambios de estado de una postulación (trazabilidad).
import { EtiquetaEstado } from './comunes';
import { fechaHora } from '../utils/formato';

export default function HistorialPostulacion({ historial }) {
  return (
    <ol className="mt-3 space-y-4 border-l-2 border-[#DCE3EA] pl-5">
      {historial.map((h) => (
        <li key={h.id} className="relative">
          <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-[#123A5F]" />
          <div className="flex flex-wrap items-center gap-2">
            <EtiquetaEstado estado={h.estadoNuevo} />
            <span className="text-[13px] text-[#67757F]">{fechaHora(h.creadoEn)}</span>
          </div>
          {h.comentario && <p className="mt-1 text-[14px] text-[#16212B]">{h.comentario}</p>}
        </li>
      ))}
    </ol>
  );
}

