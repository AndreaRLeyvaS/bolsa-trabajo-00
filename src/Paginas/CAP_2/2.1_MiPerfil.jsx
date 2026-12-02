// HU-2 · 2.1 Mi perfil (rol: ESTUDIANTE) — datos desde GET /api/estudiantes/me
import { perfilApi } from '../../api/perfil.api';
import { useCarga } from '../../hooks/useCarga';
import { Pagina, TituloPagina, Cargando, ErrorCarga } from '../../componentes/comunes';
import PerfilEstudiante from '../../componentes/PerfilEstudiante';

export default function MiPerfil() {
  const { datos: perfil, cargando, error, recargar } = useCarga(() => perfilApi.mio(), []);

  return (
    <Pagina>
      <TituloPagina titulo="Mi perfil" subtitulo="Esto es lo que verán las empresas cuando postules." />
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} alReintentar={recargar} />}
      {perfil && <PerfilEstudiante perfil={perfil} editable />}
    </Pagina>
  );
}
