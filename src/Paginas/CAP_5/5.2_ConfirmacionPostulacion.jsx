// HU-5 · 5.2 Confirmación de la postulación — GET /api/postulaciones/:id
import { Link, useParams } from 'react-router-dom';
import { postulacionApi } from '../../api/postulacion.api';
import { useCarga } from '../../hooks/useCarga';
import { fechaHora } from '../../utils/formato';
import { Pagina, Cargando, ErrorCarga, EtiquetaEstado, tarjeta, botonPrimario, botonSecundario } from '../../componentes/comunes';

export default function ConfirmacionPostulacion() {
  const { id } = useParams();
  const { datos: p, cargando, error } = useCarga(() => postulacionApi.detalle(id), [id]);

  return (
    <Pagina ancho="max-w-[720px]">
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {p && (
        <section className={`${tarjeta} p-8 text-center`}>
          <div className="mx-auto h-14 w-14 rounded-full bg-[#E3F2EA] text-[#2F7D4F] text-2xl font-bold flex items-center justify-center" aria-hidden="true">✓</div>
          <h1 className="mt-4 text-[24px] font-bold text-[#123A5F]">¡Postulación enviada!</h1>
          <p className="mt-2 text-[15px] text-[#16212B]">
            Postulaste a <strong>{p.convocatoria.puesto}</strong> en {p.convocatoria.empresa.razonSocial}.
          </p>
          <p className="mt-1 text-[13px] text-[#67757F] flex items-center justify-center gap-2">
            {fechaHora(p.creadoEn)} · Estado: <EtiquetaEstado estado={p.estado} />
          </p>
          <div className="mt-6 rounded-md bg-[#F7F9FB] p-4 text-left text-[14px] text-[#16212B]">
            <p className="font-semibold text-[#123A5F]">¿Qué sigue?</p>
            <ol className="mt-2 list-decimal pl-5 space-y-1">
              <li>La empresa revisa tu perfil y tu mensaje.</li>
              <li>Cuando cambie el estado lo verás en "Mis postulaciones".</li>
              <li>Puedes retirar la postulación mientras esté recibida o en revisión.</li>
            </ol>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/convocatorias" className={botonSecundario}>Seguir buscando</Link>
            <Link to={`/postulaciones/${p.id}`} className={botonPrimario}>Ver mi postulación</Link>
          </div>
        </section>
      )}
    </Pagina>
  );
}
