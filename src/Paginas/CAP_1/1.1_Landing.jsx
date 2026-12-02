// HU-1 · 1.1 Página de inicio. Números y convocatorias destacadas vienen de la API (HU-4).
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { catalogoApi } from '../../api/catalogo.api';
import { useCatalogos } from '../../context/CatalogosContext';
import { useCarga } from '../../hooks/useCarga';
import { soles, fecha } from '../../utils/formato';
import { Avatar } from '../../componentes/comunes';

export default function Landing() {
  const navigate = useNavigate();
  const { carreras } = useCatalogos();
  const [puesto, setPuesto] = useState('');
  const [carrera, setCarrera] = useState('');
  const [imagenOk, setImagenOk] = useState(true);
  const { datos: resumen } = useCarga(() => catalogoApi.resumen(), []);
  const { datos: destacadas, cargando } = useCarga(() => catalogoApi.buscar({ orden: 'recientes', porPagina: 4 }), []);

  const buscar = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (puesto.trim()) p.set('q', puesto.trim());
    if (carrera) p.set('carreras', carrera);
    navigate(`/convocatorias${p.toString() ? `?${p}` : ''}`);
  };

  return (
    <>
      {/* Presentación y buscador */}
      <section className="bg-[#E6EEF5] px-6 py-6">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h1 className="text-[28px] font-bold leading-8 text-[#123A5F]">
              Tu primera práctica empieza aquí
            </h1>

            <p className="mt-4 max-w-[520px] text-[15px] leading-[22px] text-[#16212B]">
              Convocatorias de prácticas pre-profesionales publicadas por
              empresas para estudiantes de la Universidad de Lima. Postula
              con tu perfil y sigue el estado de cada postulación.
            </p>

            <form onSubmit={buscar} className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <label
                  htmlFor="puesto"
                  className="mb-2 block text-xs font-semibold tracking-widest text-[#123A5F]"
                >
                  PUESTO
                </label>

                <input
                  id="puesto"
                  type="text"
                  value={puesto}
                  onChange={(e) => setPuesto(e.target.value)}
                  placeholder="Ej. «Practicante de Data Analytics»"
                  className="h-12 w-full rounded-md border border-[#DCE3EA] bg-white px-3 text-sm text-[#16212B]"
                />
              </div>

              <div>
                <label
                  htmlFor="carrera"
                  className="mb-2 block text-xs font-semibold tracking-widest text-[#123A5F]"
                >
                  CARRERA
                </label>

                <select
                  id="carrera"
                  value={carrera}
                  onChange={(e) => setCarrera(e.target.value)}
                  className="h-12 w-full rounded-md border border-[#DCE3EA] bg-white px-3 text-sm text-[#16212B]"
                >
                  <option value="">Todas las carreras</option>
                  {carreras.map((c) => (
                    <option key={c.valor} value={c.valor}>{c.etiqueta}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="h-12 rounded-md bg-[#123A5F] px-6 text-sm font-semibold text-white hover:bg-[#0C2A46]"
              >
                Buscar
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-6 text-xs font-semibold text-[#67757F]">
              {resumen && (
                <>
                  <p>{resumen.convocatoriasVigentes} convocatorias vigentes</p>
                  <p>{resumen.empresasPublicando} empresas publicando</p>
                  <p>{resumen.carreras} carreras</p>
                </>
              )}
            </div>
          </div>

          <div className="h-[152px] overflow-hidden rounded-md border border-[#DCE3EA] bg-gradient-to-br from-[#123A5F] to-[#2A5A8B] lg:h-[200px]">
            {imagenOk ? (
              <img
                src="https://bogota.gov.co/sites/default/files/styles/1050px/public/2024-03/enel-colombia-practicas-1.jpg"
                alt="Estudiantes trabajando en una oficina"
                onError={() => setImagenOk(false)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col justify-center px-6 text-white">
                <p className="text-sm font-semibold uppercase tracking-widest text-[#A3B8C9]">PrácticaLima</p>
                <p className="mt-1 text-lg font-bold">Prácticas para estudiantes de la Universidad de Lima</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Convocatorias */}
      <section
        id="convocatorias"
        className="mx-auto max-w-[1200px] px-6 py-5 xl:px-0"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#123A5F]">
            Convocatorias destacadas
          </h2>

          <Link
            to="/convocatorias"
            className="text-sm font-semibold text-[#0F8B7E]"
          >
            Ver todas las convocatorias →
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {cargando && <p className="text-sm text-[#67757F]">Cargando convocatorias...</p>}
          {destacadas && destacadas.items.length === 0 && (
            <p className="text-sm text-[#67757F]">Aún no hay convocatorias vigentes.</p>
          )}
          {destacadas?.items.map((c) => (
            <article key={c.id} className="rounded-md border border-[#DCE3EA] bg-white p-4">
              <div className="flex items-start gap-3">
                <Avatar nombre={c.empresa.razonSocial} url={c.empresa.logoUrl} />
                <div className="min-w-0 flex-1">
                  <Link to={`/convocatorias/${c.id}`} className="text-base font-medium text-[#123A5F] hover:underline">
                    {c.puesto}
                  </Link>
                  <p className="mt-1 text-sm text-[#16212B]">
                    {c.empresa.razonSocial} · {c.empresa.sector}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#67757F]">
                      {c.carrerasNombres[0]} · {c.modalidadNombre} · {c.distrito}
                    </p>
                    <p className="text-sm font-bold text-[#16212B] tabular-nums">{soles(c.subvencion)}</p>
                    <p className="text-xs text-[#67757F]">Cierra {fecha(c.fechaCierre)}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Cómo funciona */}
        <div
          id="como-funciona"
          className="mt-3 grid gap-3 md:grid-cols-3"
        >
          <article className="rounded-md border border-[#DCE3EA] bg-white p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#123A5F] text-xs text-white">
                1
              </span>

              <h3 className="text-sm font-semibold text-[#16212B]">
                Crea tu perfil
              </h3>
            </div>

            <p className="mt-2 text-sm text-[#67757F]">
              Carrera, ciclo, habilidades y experiencia en un solo lugar.
            </p>
          </article>

          <article className="rounded-md border border-[#DCE3EA] bg-white p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#123A5F] text-xs text-white">
                2
              </span>

              <h3 className="text-sm font-semibold text-[#16212B]">
                Postula en un clic
              </h3>
            </div>

            <p className="mt-2 text-sm text-[#67757F]">
              Enviamos tu perfil y un mensaje opcional al reclutador.
            </p>
          </article>

          <article className="rounded-md border border-[#DCE3EA] bg-white p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#123A5F] text-xs text-white">
                3
              </span>

              <h3 className="text-sm font-semibold text-[#16212B]">
                Sigue el estado
              </h3>
            </div>

            <p className="mt-2 text-sm text-[#67757F]">
              Recibida, en revisión, aceptada o descartada, sin llamadas.
            </p>
          </article>
        </div>

        {/* Sección para empresas */}
        <div
          id="empresas"
          className="mt-4 flex flex-col justify-between gap-4 rounded-md bg-[#123A5F] p-6 text-white md:flex-row md:items-center"
        >
          <div>
            <h2 className="text-xl font-semibold">
              ¿Buscas practicantes de la Universidad de Lima?
            </h2>

            <p className="mt-2 text-sm text-[#E6EEF5]">
              Publica tu convocatoria y recibe postulaciones filtradas
              por carrera y ciclo.
            </p>
          </div>

          <Link
            id="publicar"
            to="/registro-empresa"
            className="shrink-0 rounded-md bg-[#0F8B7E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0C756A]"
          >
            Publicar convocatoria
          </Link>
        </div>
      </section>
    </>
  );
}
