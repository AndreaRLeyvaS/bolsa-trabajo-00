// HU-2 · 2.4 Vista pública del perfil (la ve la empresa) — GET /api/estudiantes/:id
import { useNavigate, useParams } from 'react-router-dom';
import { perfilApi } from '../../api/perfil.api';
import { useCarga } from '../../hooks/useCarga';
import { Pagina, TituloPagina, Cargando, ErrorCarga, botonSecundario } from '../../componentes/comunes';
import PerfilEstudiante from '../../componentes/PerfilEstudiante';

export default function VistaPublicaPerfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { datos: perfil, cargando, error } = useCarga(() => perfilApi.publico(id), [id]);

  return (
    <Pagina>
      <TituloPagina
        titulo="Perfil del estudiante"
        subtitulo="Vista pública: así ven las empresas este perfil."
        acciones={<button onClick={() => navigate(-1)} className={botonSecundario}>Volver</button>}
      />
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {perfil && <PerfilEstudiante perfil={perfil} />}
    </Pagina>
  );
}
