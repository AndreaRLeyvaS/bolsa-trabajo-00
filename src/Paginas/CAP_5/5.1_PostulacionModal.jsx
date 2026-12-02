// HU-5 · 5.1 Postular: resumen previo del perfil que se enviará + mensaje opcional
// Ruta: /convocatorias/:id/postular — GET /api/postulaciones/previa/:id y POST /api/postulaciones
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { postulacionApi } from '../../api/postulacion.api';
import { useCarga } from '../../hooks/useCarga';
import { soles, fecha } from '../../utils/formato';
import {
  Pagina, TituloPagina, Cargando, ErrorCarga, Avatar, EtiquetaEstado, Campo, claseInput, tarjeta,
  botonPrimario, botonSecundario, useAviso,
} from '../../componentes/comunes';
import { Completitud } from '../../componentes/PerfilEstudiante';

const MAX = 500;

export default function PostulacionModal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const avisar = useAviso();
  const { datos, cargando, error } = useCarga(() => postulacionApi.previa(id), [id]);
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState('');

  const enviar = async () => {
    if (mensaje.length > MAX) {
      setErrorMensaje(`Máximo ${MAX} caracteres.`);
      return;
    }
    setEnviando(true);
    try {
      const p = await postulacionApi.postular(Number(id), mensaje.trim() || null);
      navigate(`/postulaciones/${p.id}/confirmacion`, { replace: true });
    } catch (err) {
      setErrorMensaje(err.errores?.mensaje ?? '');
      avisar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <Pagina><Cargando /></Pagina>;
  if (error) return <Pagina><ErrorCarga error={error} /></Pagina>;

  const { convocatoria: c, perfil, advertencias, postulacionExistente } = datos;

  return (
    <Pagina ancho="max-w-[960px]">
      <TituloPagina titulo="Postular a la convocatoria" subtitulo="Revisa lo que se enviará al reclutador antes de confirmar." />

      <section className={`${tarjeta} p-5 flex gap-4`}>
        <Avatar nombre={c.empresa.razonSocial} url={c.empresa.logoUrl} />
        <div>
          <p className="text-[17px] font-semibold text-[#123A5F]">{c.puesto}</p>
          <p className="text-[14px] text-[#16212B]">{c.empresa.razonSocial}</p>
          <p className="text-[13px] text-[#67757F]">{c.modalidadNombre} · {c.jornadaNombre} · {soles(c.subvencion)} · Cierra {fecha(c.fechaCierre)}</p>
        </div>
      </section>

      {postulacionExistente ? (
        <section className={`${tarjeta} mt-5 p-6 text-center`}>
          <p className="text-[16px] font-semibold text-[#123A5F] flex items-center justify-center gap-2">
            Ya postulaste a esta convocatoria <EtiquetaEstado estado={postulacionExistente.estado} />
          </p>
          <Link to={`/postulaciones/${postulacionExistente.id}`} className={`${botonPrimario} mt-4`}>Ver mi postulación</Link>
        </section>
      ) : !c.vigente ? (
        <section className={`${tarjeta} mt-5 p-6 text-center text-[15px] font-semibold text-[#B4322B]`}>Esta convocatoria ya no recibe postulaciones.</section>
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            {advertencias.length > 0 && (
              <div className="rounded-md border border-[#B7791F] bg-[#F8EFDE] p-4 text-[14px] text-[#7A5212]">
                <p className="font-semibold">Ten en cuenta:</p>
                <ul className="mt-1 list-disc pl-5">{advertencias.map((a) => <li key={a}>{a}</li>)}</ul>
                <p className="mt-1">Puedes postular igual; la empresa decidirá.</p>
              </div>
            )}

            <section className={`${tarjeta} p-5`}>
              <h2 className="text-[16px] font-semibold text-[#123A5F]">Perfil que se enviará</h2>
              <div className="mt-3 flex items-center gap-3">
                <Avatar nombre={perfil.nombre} url={perfil.fotoUrl} tamano={48} redondo />
                <div>
                  <p className="text-[15px] font-semibold">{perfil.nombre}</p>
                  <p className="text-[13px] text-[#67757F]">{perfil.carreraNombre} · Ciclo {perfil.ciclo} · {perfil.correo}</p>
                </div>
              </div>
              {perfil.resumen && <p className="mt-3 text-[14px] text-[#16212B] line-clamp-3">{perfil.resumen}</p>}
              <p className="mt-3 text-[13px] text-[#67757F]">
                {perfil.habilidades.length} habilidades · {perfil.experiencias.length} experiencias ·{' '}
                <Link to="/estudiante/perfil" className="font-semibold text-[#123A5F] hover:underline">Editar mi perfil</Link>
              </p>
            </section>

            <section className={`${tarjeta} p-5`}>
              <Campo id="mensaje" etiqueta="Mensaje al reclutador (opcional)" error={errorMensaje} ayuda={`${mensaje.length}/${MAX}`}>
                <textarea
                  id="mensaje"
                  rows={5}
                  value={mensaje}
                  onChange={(e) => { setMensaje(e.target.value); setErrorMensaje(''); }}
                  placeholder="Cuéntale brevemente por qué te interesa el puesto."
                  className={`${claseInput(errorMensaje)} h-auto py-2`}
                />
              </Campo>
            </section>

            <div className="flex justify-end gap-3">
              <button onClick={() => navigate(-1)} className={botonSecundario}>Cancelar</button>
              <button onClick={enviar} disabled={enviando} className={botonPrimario}>{enviando ? 'Enviando...' : 'Confirmar postulación'}</button>
            </div>
          </div>
          <aside><Completitud completitud={perfil.completitud} /></aside>
        </div>
      )}
    </Pagina>
  );
}
