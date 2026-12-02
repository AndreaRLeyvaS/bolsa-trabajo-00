import { peticion } from './cliente';

// HU-2 · Perfil del estudiante (Naomi)
export const perfilApi = {
  mio: () => peticion('/estudiantes/me'),
  actualizar: (datos) => peticion('/estudiantes/me', { metodo: 'PUT', cuerpo: datos }),
  publico: (id) => peticion(`/estudiantes/${id}`),
  crearHabilidad: (datos) => peticion('/estudiantes/me/habilidades', { metodo: 'POST', cuerpo: datos }),
  actualizarHabilidad: (id, datos) => peticion(`/estudiantes/me/habilidades/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminarHabilidad: (id) => peticion(`/estudiantes/me/habilidades/${id}`, { metodo: 'DELETE' }),
  crearExperiencia: (datos) => peticion('/estudiantes/me/experiencias', { metodo: 'POST', cuerpo: datos }),
  actualizarExperiencia: (id, datos) => peticion(`/estudiantes/me/experiencias/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminarExperiencia: (id) => peticion(`/estudiantes/me/experiencias/${id}`, { metodo: 'DELETE' }),
};
