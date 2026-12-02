// HU-3 · 3.1 Perfil de mi empresa — GET /api/empresas/me
import { Link } from 'react-router-dom';
import { empresaApi } from '../../api/empresa.api';
import { useCarga } from '../../hooks/useCarga';
import { Pagina, TituloPagina, Cargando, ErrorCarga, Avatar, tarjeta, botonPrimario, botonSecundario } from '../../componentes/comunes';

function Dato({ etiqueta, valor }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#67757F]">{etiqueta}</dt>
      <dd className="mt-0.5 text-[15px] text-[#16212B]">{valor || <span className="text-[#67757F]">Sin completar</span>}</dd>
    </div>
  );
}

export default function PerfilEmpresa() {
  const { datos: e, cargando, error, recargar } = useCarga(() => empresaApi.mia(), []);

  return (
    <Pagina>
      <TituloPagina
        titulo="Perfil de la empresa"
        subtitulo="Estos datos aparecen en tu ficha pública y en cada convocatoria."
        acciones={
          e && (
            <>
              <Link to={`/empresas/${e.id}`} className={botonSecundario}>Ver ficha pública</Link>
              <Link to="/empresa/editar-perfil" className={botonPrimario}>Editar perfil</Link>
            </>
          )
        }
      />
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} alReintentar={recargar} />}
      {e && (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <section className={`${tarjeta} p-6`}>
            <div className="flex items-center gap-4">
              <Avatar nombre={e.razonSocial} url={e.logoUrl} tamano={72} />
              <div>
                <h2 className="text-[22px] font-bold text-[#123A5F]">{e.razonSocial}</h2>
                <p className="text-[14px] text-[#67757F]">{e.sector} · {e.tamano}</p>
              </div>
            </div>
            <div className="mt-5">
              <h3 className="text-[15px] font-semibold text-[#123A5F]">Sobre la empresa</h3>
              <p className="mt-1 text-[15px] leading-6 text-[#16212B] whitespace-pre-line">
                {e.descripcion || <span className="text-[#67757F]">Agrega una descripción para que los estudiantes conozcan tu empresa.</span>}
              </p>
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Dato etiqueta="RUC" valor={e.ruc} />
              <Dato etiqueta="Correo de contacto" valor={e.correo} />
              <Dato etiqueta="Teléfono" valor={e.telefono} />
              <Dato etiqueta="Distrito" valor={e.distrito} />
              <Dato etiqueta="Sitio web" valor={e.sitioWeb && <a href={e.sitioWeb} target="_blank" rel="noreferrer" className="text-[#123A5F] hover:underline">{e.sitioWeb}</a>} />
            </dl>
          </section>
          <aside className={`${tarjeta} p-5 h-fit`}>
            <h3 className="text-[16px] font-semibold text-[#123A5F]">Mis convocatorias</h3>
            <ul className="mt-3 space-y-2 text-[14px]">
              <li className="flex justify-between"><span>Publicadas</span><span className="font-bold tabular-nums">{e.resumenConvocatorias.PUBLICADA}</span></li>
              <li className="flex justify-between"><span>Borradores</span><span className="font-bold tabular-nums">{e.resumenConvocatorias.BORRADOR}</span></li>
              <li className="flex justify-between"><span>Cerradas</span><span className="font-bold tabular-nums">{e.resumenConvocatorias.CERRADA}</span></li>
            </ul>
            <Link to="/empresa/convocatorias" className="mt-4 block text-[13px] font-semibold text-[#123A5F] hover:underline">Gestionar convocatorias →</Link>
          </aside>
        </div>
      )}
    </Pagina>
  );
}
