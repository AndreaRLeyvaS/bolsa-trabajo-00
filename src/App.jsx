import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './componentes/Header';
import Footer from './componentes/Footer';
import RutaProtegida from './componentes/RutaProtegida';

// Importaciones del Capítulo 1
import Landing from './Paginas/CAP_1/1.1_Landing';
import Login from './Paginas/CAP_1/1.2_Login';
import RegistroEstudiante from './Paginas/CAP_1/1.3_RegistroEstudiante';
import RegistroEmpresa from './Paginas/CAP_1/1.4_RegistroEmpresa';
import RecuperarPassword from './Paginas/CAP_1/1.5_RecuperarPassword';
import CambiarPassword from './Paginas/CAP_1/1.6_CambiarPassword';
import Error403 from './Paginas/CAP_1/1.7.1_Error403';
import Error404 from './Paginas/CAP_1/1.7.2_Error404';

// Importaciones del Capítulo 2 (Perfil del Estudiante)
import MiPerfil from './Paginas/CAP_2/2.1_MiPerfil';
import MiPerfilEditar from './Paginas/CAP_2/2.1.1_MiPerfilEditar';
import MiPerfilHabilidades from './Paginas/CAP_2/2.2_MiPerfilHabilidades';
import MiPerfilExperiencia from './Paginas/CAP_2/2.3_MiPerfilExperiencia';
import VistaPublicaPerfil from './Paginas/CAP_2/2.4_VistaPublicaPerfil';

// Importaciones del Capítulo 3
import PerfilEmpresa from './Paginas/CAP_3/3.1_PerfilEmpresa';
import EditarPerfilEmpresa from './Paginas/CAP_3/3.1.2_EditarPerfilEmpresa';
import FichaPublicaEmpresa from './Paginas/CAP_3/3.2_FichaPublicaEmpresa';
import MisConvocatorias from './Paginas/CAP_3/3.3_MisConvocatorias';
import NuevaConvocatoria from './Paginas/CAP_3/3.4_NuevaConvocatoria';

// Importaciones del Capítulo 4
import CatalogoConvocatorias from './Paginas/CAP_4/4.1_CatalogoConvocatorias';
import DetalleConvocatoria from './Paginas/CAP_4/4.2_DetalleConvocatoria';
import ConvocatoriasGuardadas from './Paginas/CAP_4/4.3_ConvocatoriasGuardadas';

// Importaciones del Capítulo 5
import PostulacionModal from './Paginas/CAP_5/5.1_PostulacionModal';
import ConfirmacionPostulacion from './Paginas/CAP_5/5.2_ConfirmacionPostulacion';
import MisPostulaciones from './Paginas/CAP_5/5.3_MisPostulaciones';
import DetallePostulacion from './Paginas/CAP_5/5.4_DetallePostulacion';
import BandejaPostulantes from './Paginas/CAP_5/5.5_BandejaPostulantes';
import PerfilPostulante from './Paginas/CAP_5/5.6_PerfilPostulante';

// Las historias HU-6 (reseñas) y HU-7 (administración) no corresponden a un grupo
// de 5 integrantes: sus pantallas (CAP_6, CAP_7) quedan en el repositorio pero sin ruta.

const TITULO_APP = 'PrácticaLima · Bolsa de prácticas';

// Al cambiar de página: vuelve arriba (o baja a la sección del #ancla) y
// restaura el título de la pestaña. Cada página con <TituloPagina> pone el suyo.
function ManejoScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title = TITULO_APP;
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    // Se espera un momento a que la página pinte la sección del ancla
    const espera = setTimeout(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
    return () => clearTimeout(espera);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    // basename: en GitHub Pages la app vive en /<repositorio>/
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ManejoScroll />
      <Header />
      <main className="min-h-[calc(100vh-64px)]">
        <Routes>
          {/* ── Públicas (visitante) ── */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro-estudiante" element={<RegistroEstudiante />} />
          <Route path="/registro-empresa" element={<RegistroEmpresa />} />
          <Route path="/recuperar" element={<RecuperarPassword />} />
          <Route path="/acceso-denegado" element={<Error403 />} />
          <Route path="/convocatorias" element={<CatalogoConvocatorias />} />
          <Route path="/convocatorias/:id" element={<DetalleConvocatoria />} />
          <Route path="/empresas/:id" element={<FichaPublicaEmpresa />} />

          {/* ── Cualquier usuario con sesión ── */}
          <Route element={<RutaProtegida />}>
            <Route path="/cambiar-password" element={<CambiarPassword />} />
          </Route>

          {/* ── Estudiante ── */}
          <Route element={<RutaProtegida roles={['ESTUDIANTE']} />}>
            <Route path="/estudiante/perfil" element={<MiPerfil />} />
            <Route path="/estudiante/perfil/editar" element={<MiPerfilEditar />} />
            <Route path="/estudiante/perfil/habilidades" element={<MiPerfilHabilidades />} />
            <Route path="/estudiante/perfil/experiencia" element={<MiPerfilExperiencia />} />
            <Route path="/guardadas" element={<ConvocatoriasGuardadas />} />
            <Route path="/convocatorias/:id/postular" element={<PostulacionModal />} />
            <Route path="/postulaciones" element={<MisPostulaciones />} />
            <Route path="/postulaciones/:id" element={<DetallePostulacion />} />
            <Route path="/postulaciones/:id/confirmacion" element={<ConfirmacionPostulacion />} />
          </Route>

          {/* ── Estudiante (su propia vista) o empresa ── */}
          <Route element={<RutaProtegida roles={['ESTUDIANTE', 'EMPRESA']} />}>
            <Route path="/estudiantes/:id" element={<VistaPublicaPerfil />} />
          </Route>

          {/* ── Empresa ── */}
          <Route element={<RutaProtegida roles={['EMPRESA']} />}>
            <Route path="/empresa/perfil" element={<PerfilEmpresa />} />
            <Route path="/empresa/editar-perfil" element={<EditarPerfilEmpresa />} />
            <Route path="/empresa/convocatorias" element={<MisConvocatorias />} />
            <Route path="/empresa/convocatorias/nueva" element={<NuevaConvocatoria />} />
            <Route path="/empresa/convocatorias/:id/editar" element={<NuevaConvocatoria />} />
            <Route path="/empresa/convocatorias/:id/postulantes" element={<BandejaPostulantes />} />
            <Route path="/empresa/postulaciones/:id" element={<PerfilPostulante />} />
          </Route>

          {/* Rutas antiguas de la primera entrega */}
          <Route path="/empresa/nueva-convocatoria" element={<Navigate to="/empresa/convocatorias/nueva" replace />} />

          {/* 404 */}
          <Route path="*" element={<Error404 />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
