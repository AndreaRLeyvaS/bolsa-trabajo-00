// HU-3 · 3.2 Ficha pública de la empresa con sus convocatorias vigentes — GET /api/empresas/:id
import { useParams } from 'react-router-dom';
import { empresaApi } from '../../api/empresa.api';
import { useCarga } from '../../hooks/useCarga';
import { Pagina, Cargando, ErrorCarga, EstadoVacio, Avatar, TarjetaConvocatoria, tarjeta } from '../../componentes/comunes';

export default function FichaPublicaEmpresa() {
  const { id } = useParams();
  const { datos: e, cargando, error } = useCarga(() => empresaApi.ficha(id), [id]);

  return (
    <Pagina>
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {e && (
        <>
          <section className={`${tarjeta} p-6 flex flex-col sm:flex-row gap-5`}>
            <Avatar nombre={e.razonSocial} url={e.logoUrl} tamano={88} />
            <div className="flex-1">
              <h1 className="text-[28px] font-bold text-[#123A5F]">{e.razonSocial}</h1>
              <p className="text-[15px] text-[#16212B]">
                {e.sector} · {e.tamano}{e.distrito ? ` · ${e.distrito}` : ''}
              </p>
              {e.sitioWeb && (
                <a href={e.sitioWeb} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[13px] font-semibold text-[#123A5F] hover:underline">
                  {e.sitioWeb} ↗
                </a>
              )}
              {e.descripcion && <p className="mt-4 text-[15px] leading-6 text-[#16212B] whitespace-pre-line">{e.descripcion}</p>}
            </div>
          </section>

          <h2 className="mt-8 mb-4 text-[20px] font-semibold text-[#123A5F]">
            Convocatorias vigentes ({e.convocatorias.length})
          </h2>
          {e.convocatorias.length === 0 ? (
            <EstadoVacio titulo="Esta empresa no tiene convocatorias vigentes" texto="Vuelve pronto: las empresas publican nuevas convocatorias cada semana." />
          ) : (
            <div className="space-y-3">
              {e.convocatorias.map((c) => <TarjetaConvocatoria key={c.id} conv={c} />)}
            </div>
          )}
        </>
      )}
    </Pagina>
  );
}
