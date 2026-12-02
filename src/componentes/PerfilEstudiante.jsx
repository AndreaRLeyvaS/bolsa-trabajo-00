// HU-2 · Presentación del perfil del estudiante.
// La usan "Mi perfil" (2.1), la vista pública (2.4) y el perfil del postulante (5.6).
import { Link } from 'react-router-dom';
import { Avatar, EstadoVacio, tarjeta } from './comunes';
import { mesAnio } from '../utils/formato';

const NIVEL = { BASICO: 'Básico', INTERMEDIO: 'Intermedio', AVANZADO: 'Avanzado' };
const ANCHO_NIVEL = { BASICO: 'w-1/3', INTERMEDIO: 'w-2/3', AVANZADO: 'w-full' };

export function Completitud({ completitud }) {
  const { porcentaje, pendientes } = completitud;
  return (
    <section className={`${tarjeta} p-5`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-[16px] font-semibold text-[#123A5F]">Perfil completo al {porcentaje}%</h2>
        <span className={`whitespace-nowrap text-[13px] ${pendientes.length === 0 ? 'font-semibold text-[#2F7D4F]' : 'text-[#67757F]'}`}>
          {pendientes.length === 0 ? '¡Listo para postular!' : `${pendientes.length} ${pendientes.length === 1 ? 'pendiente' : 'pendientes'}`}
        </span>
      </div>
      <div className="mt-3 h-2 rounded-full bg-[#DCE3EA]" role="progressbar" aria-valuenow={porcentaje} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-2 rounded-full ${porcentaje === 100 ? 'bg-[#2F7D4F]' : 'bg-[#123A5F]'}`} style={{ width: `${porcentaje}%` }} />
      </div>
      {pendientes.length > 0 && (
        <ul className="mt-3 space-y-1 text-[13px] text-[#16212B]">
          {pendientes.map((p) => (
            <li key={p.clave} className="flex gap-2">
              <span className="text-[#B7791F]">•</span>
              {p.texto}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Enlace({ href, texto }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-[#123A5F] hover:underline">
      {texto} ↗
    </a>
  );
}

export default function PerfilEstudiante({ perfil, editable = false }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        {/* Cabecera */}
        <section className={`${tarjeta} p-6 flex flex-col sm:flex-row gap-5`}>
          <Avatar nombre={perfil.nombre} url={perfil.fotoUrl} tamano={88} redondo />
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[24px] font-bold text-[#123A5F]">{perfil.nombre}</h2>
                <p className="text-[15px] text-[#16212B]">
                  {perfil.carreraNombre} · Ciclo {perfil.ciclo}
                  {perfil.distrito ? ` · ${perfil.distrito}` : ''}
                </p>
              </div>
              {editable && (
                <Link to="/estudiante/perfil/editar" className="h-9 px-4 inline-flex items-center rounded-md border border-[#DCE3EA] text-sm font-semibold text-[#123A5F] hover:bg-[#F5F7FA]">
                  Editar datos
                </Link>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[#67757F]">
              {perfil.correo && <span>{perfil.correo}</span>}
              {perfil.telefono && <span>{perfil.telefono}</span>}
            </div>
            <div className="mt-2 flex flex-wrap gap-4">
              <Enlace href={perfil.linkedin} texto="LinkedIn" />
              <Enlace href={perfil.github} texto="GitHub" />
              <Enlace href={perfil.portafolio} texto="Portafolio" />
            </div>
          </div>
        </section>

        {/* Resumen */}
        <section className={`${tarjeta} p-6`}>
          <h3 className="text-[16px] font-semibold text-[#123A5F]">Resumen profesional</h3>
          {perfil.resumen ? (
            <p className="mt-2 text-[15px] leading-6 text-[#16212B] whitespace-pre-line">{perfil.resumen}</p>
          ) : (
            <p className="mt-2 text-sm text-[#67757F]">
              {editable ? 'Aún no escribes tu resumen. Cuéntales a las empresas quién eres y qué buscas.' : 'Sin resumen profesional.'}
            </p>
          )}
        </section>

        {/* Experiencia */}
        <section className={`${tarjeta} p-6`}>
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-[#123A5F]">Experiencia</h3>
            {editable && (
              <Link to="/estudiante/perfil/experiencia" className="text-[13px] font-semibold text-[#123A5F] hover:underline">
                Gestionar
              </Link>
            )}
          </div>
          {perfil.experiencias.length === 0 ? (
            <p className="mt-2 text-sm text-[#67757F]">{editable ? 'Agrega prácticas, voluntariados o proyectos.' : 'Sin experiencia registrada.'}</p>
          ) : (
            <ol className="mt-4 space-y-4 border-l-2 border-[#DCE3EA] pl-5">
              {perfil.experiencias.map((x) => (
                <li key={x.id} className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-[#123A5F]" />
                  <p className="text-[15px] font-semibold text-[#16212B]">{x.cargo}</p>
                  <p className="text-[14px] text-[#16212B]">{x.organizacion}</p>
                  <p className="text-[13px] text-[#67757F]">
                    {mesAnio(x.fechaInicio)} – {x.fechaFin ? mesAnio(x.fechaFin) : 'Actualidad'}
                  </p>
                  {x.descripcion && <p className="mt-1 text-[14px] text-[#16212B]">{x.descripcion}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <aside className="space-y-5">
        {editable && perfil.completitud && <Completitud completitud={perfil.completitud} />}
        <section className={`${tarjeta} p-5`}>
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-[#123A5F]">Habilidades</h3>
            {editable && (
              <Link to="/estudiante/perfil/habilidades" className="text-[13px] font-semibold text-[#123A5F] hover:underline">
                Gestionar
              </Link>
            )}
          </div>
          {perfil.habilidades.length === 0 ? (
            <p className="mt-2 text-sm text-[#67757F]">{editable ? 'Registra tus habilidades y su nivel.' : 'Sin habilidades registradas.'}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {perfil.habilidades.map((h) => (
                <li key={h.id}>
                  <div className="flex justify-between text-[14px]">
                    <span className="font-medium text-[#16212B]">{h.nombre}</span>
                    <span className="text-[#67757F]">{NIVEL[h.nivel]}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-[#DCE3EA]">
                    <div className={`h-1.5 rounded-full bg-[#123A5F] ${ANCHO_NIVEL[h.nivel]}`} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        {editable && (
          <Link to={`/estudiantes/${perfil.id}`} className="block text-center text-[13px] font-semibold text-[#123A5F] hover:underline">
            Ver mi perfil como lo ve una empresa
          </Link>
        )}
      </aside>
    </div>
  );
}

export { EstadoVacio };
