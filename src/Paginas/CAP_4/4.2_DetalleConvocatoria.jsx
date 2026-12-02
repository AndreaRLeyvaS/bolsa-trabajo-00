// HU-4 · 4.2 Detalle de la convocatoria — GET /api/catalogo/:id
import { Link, useLocation, useParams } from 'react-router-dom';
import { catalogoApi } from '../../api/catalogo.api';
import { useAuth } from '../../context/AuthContext';
import { useCarga } from '../../hooks/useCarga';
import { soles, fecha, textoCierre } from '../../utils/formato';
import { Pagina, Cargando, ErrorCarga, Avatar, EtiquetaEstado, tarjeta, botonPrimario, botonSecundario } from '../../componentes/comunes';
import BotonGuardar from '../../componentes/BotonGuardar';

function Dato({ etiqueta, valor }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#67757F]">{etiqueta}</dt>
      <dd className="mt-0.5 text-[15px] font-medium text-[#16212B]">{valor}</dd>
    </div>
  );
}

function Postular({ c }) {
  const { usuario } = useAuth();
  const location = useLocation();
  if (!usuario) {
    return (
      <Link to="/login" state={{ desde: location.pathname }} className={`${botonPrimario} w-full`}>
        Inicia sesión para postular
      </Link>
    );
  }
  if (usuario.rol !== 'ESTUDIANTE') return null;
  if (c.postulacion) {
    return (
      <div className="space-y-2">
        <p className="text-[14px] text-[#16212B] flex items-center gap-2">Ya postulaste <EtiquetaEstado estado={c.postulacion.estado} /></p>
        <Link to={`/postulaciones/${c.postulacion.id}`} className={`${botonSecundario} w-full`}>Ver mi postulación</Link>
      </div>
    );
  }
  if (!c.vigente) return <p className="text-[14px] font-semibold text-[#B4322B]">Esta convocatoria ya no recibe postulaciones.</p>;
  return <Link to={`/convocatorias/${c.id}/postular`} className={`${botonPrimario} w-full`}>Postular</Link>;
}

export default function DetalleConvocatoria() {
  const { id } = useParams();
  const { datos: c, cargando, error } = useCarga(() => catalogoApi.detalle(id), [id]);

  return (
    <Pagina>
      <Link to="/convocatorias" className="text-[13px] font-semibold text-[#123A5F] hover:underline">← Volver al catálogo</Link>
      {cargando && <Cargando />}
      {error && <div className="mt-4"><ErrorCarga error={error} /></div>}
      {c && (
        <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <section className={`${tarjeta} p-6`}>
              <div className="flex gap-4">
                <Avatar nombre={c.empresa.razonSocial} url={c.empresa.logoUrl} tamano={56} />
                <div className="flex-1">
                  <h1 className="text-[26px] leading-8 font-bold text-[#123A5F]">{c.puesto}</h1>
                  <Link to={`/empresas/${c.empresa.id}`} className="text-[15px] text-[#16212B] hover:underline">
                    {c.empresa.razonSocial} · {c.empresa.sector}
                  </Link>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {!c.vigente && <EtiquetaEstado estado="CERRADA" texto="Cerrada" />}
                    {c.vigente && c.diasParaCierre <= 5 && <span className="bg-[#F8EFDE] text-[#B7791F] text-[12px] font-semibold px-2 py-0.5 rounded">{textoCierre(c.diasParaCierre)}</span>}
                  </div>
                </div>
              </div>
              <dl className="mt-6 grid gap-4 grid-cols-2 sm:grid-cols-4">
                <Dato etiqueta="Subvención" valor={`${soles(c.subvencion)} / mes`} />
                <Dato etiqueta="Modalidad" valor={c.modalidadNombre} />
                <Dato etiqueta="Jornada" valor={c.jornadaNombre} />
                <Dato etiqueta="Distrito" valor={c.distrito} />
                <Dato etiqueta="Duración" valor={`${c.duracionMeses} meses`} />
                <Dato etiqueta="Vacantes" valor={c.vacantes} />
                <Dato etiqueta="Ciclo mínimo" valor={`Ciclo ${c.cicloMinimo}`} />
                <Dato etiqueta="Cierre" valor={fecha(c.fechaCierre)} />
              </dl>
            </section>

            <section className={`${tarjeta} p-6`}>
              <h2 className="text-[17px] font-semibold text-[#123A5F]">Descripción</h2>
              <p className="mt-2 text-[15px] leading-6 text-[#16212B] whitespace-pre-line">{c.descripcion}</p>
              <h2 className="mt-6 text-[17px] font-semibold text-[#123A5F]">Funciones</h2>
              <ul className="mt-2 list-disc pl-5 space-y-1 text-[15px] text-[#16212B]">
                {c.funciones.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <h2 className="mt-6 text-[17px] font-semibold text-[#123A5F]">Carreras</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {c.carrerasNombres.map((n) => <span key={n} className="px-2.5 py-1 rounded bg-[#E6EEF5] text-[13px] font-semibold text-[#123A5F]">{n}</span>)}
              </div>
              {c.habilidades.length > 0 && (
                <>
                  <h2 className="mt-6 text-[17px] font-semibold text-[#123A5F]">Habilidades requeridas</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {c.habilidades.map((h) => <span key={h} className="px-2.5 py-1 rounded border border-[#DCE3EA] text-[13px] text-[#16212B]">{h}</span>)}
                  </div>
                </>
              )}
            </section>
          </div>

          <aside className="space-y-5">
            <section className={`${tarjeta} p-5 space-y-3`}>
              <Postular c={c} />
              <div className="flex justify-center"><BotonGuardar conv={c} /></div>
            </section>
            <section className={`${tarjeta} p-5`}>
              <h2 className="text-[16px] font-semibold text-[#123A5F]">Sobre {c.empresa.razonSocial}</h2>
              <p className="mt-1 text-[13px] text-[#67757F]">{c.empresa.sector}{c.empresa.tamano ? ` · ${c.empresa.tamano}` : ''}</p>
              {c.empresa.descripcion && <p className="mt-2 text-[14px] text-[#16212B] line-clamp-5">{c.empresa.descripcion}</p>}
              <Link to={`/empresas/${c.empresa.id}`} className="mt-3 inline-block text-[13px] font-semibold text-[#123A5F] hover:underline">Ver ficha de la empresa →</Link>
            </section>
          </aside>
        </div>
      )}
    </Pagina>
  );
}
