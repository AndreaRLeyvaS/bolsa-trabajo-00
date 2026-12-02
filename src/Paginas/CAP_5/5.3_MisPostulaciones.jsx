// HU-5 · 5.3 Mis postulaciones con filtro por estado — GET /api/postulaciones/mias
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { postulacionApi } from '../../api/postulacion.api';
import { useCarga } from '../../hooks/useCarga';
import { fecha, hace } from '../../utils/formato';
import { Pagina, TituloPagina, Cargando, ErrorCarga, EstadoVacio, EtiquetaEstado, Avatar, tarjeta, botonPrimario } from '../../componentes/comunes';

const PESTANAS = [
  ['', 'Todas'], ['RECIBIDA', 'Recibidas'], ['EN_REVISION', 'En revisión'], ['ACEPTADA', 'Aceptadas'],
  ['DESCARTADA', 'Descartadas'], ['RETIRADA', 'Retiradas'],
];

export default function MisPostulaciones() {
  const [estado, setEstado] = useState('');
  const { datos, cargando, error, recargar } = useCarga(() => postulacionApi.mias(estado), [estado]);
  const total = datos ? Object.values(datos.conteo).reduce((a, b) => a + b, 0) : 0;

  return (
    <Pagina>
      <TituloPagina titulo="Mis postulaciones" subtitulo="Sigue el estado de cada convocatoria a la que postulaste." />

      <div className="flex flex-wrap gap-2 mb-5" role="tablist">
        {PESTANAS.map(([valor, texto]) => {
          const n = valor ? datos?.conteo?.[valor] ?? 0 : total;
          return (
            <button
              key={valor}
              role="tab"
              aria-selected={estado === valor}
              onClick={() => setEstado(valor)}
              className={`h-9 px-3 rounded-md text-[13px] font-semibold border ${estado === valor ? 'bg-[#123A5F] border-[#123A5F] text-white' : 'bg-white border-[#DCE3EA] text-[#16212B]'}`}
            >
              {texto} <span className="tabular-nums opacity-70">{datos ? n : ''}</span>
            </button>
          );
        })}
      </div>

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} alReintentar={recargar} />}
      {datos && datos.items.length === 0 && (
        <EstadoVacio
          titulo={estado ? 'No tienes postulaciones en este estado' : 'Todavía no postulas a ninguna convocatoria'}
          texto={estado ? 'Prueba con otra pestaña.' : 'Explora el catálogo y postula con tu perfil.'}
          accion={!estado && <Link to="/convocatorias" className={botonPrimario}>Ver convocatorias</Link>}
        />
      )}
      {datos && datos.items.length > 0 && (
        <ul className="space-y-3">
          {datos.items.map((p) => (
            <li key={p.id}>
              <Link to={`/postulaciones/${p.id}`} className={`${tarjeta} px-5 py-4 flex items-center gap-4 hover:border-[#123A5F] transition`}>
                <Avatar nombre={p.convocatoria.empresa.razonSocial} url={p.convocatoria.empresa.logoUrl} />
                <div className="flex-1 min-w-0">
                  <p className="text-[16px] font-semibold text-[#123A5F]">{p.convocatoria.puesto}</p>
                  <p className="text-[14px] text-[#16212B]">{p.convocatoria.empresa.razonSocial}</p>
                  <p className="text-[13px] text-[#67757F]">Postulaste el {fecha(p.creadoEn)} · Actualizada {hace(p.actualizadoEn)}</p>
                </div>
                <EtiquetaEstado estado={p.estado} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Pagina>
  );
}
