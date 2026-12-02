import { peticion, conQuery } from './cliente';

// HU-5 · Postulaciones (Micaela)
export const postulacionApi = {
  previa: (convocatoriaId) => peticion(`/postulaciones/previa/${convocatoriaId}`),
  postular: (convocatoriaId, mensaje) => peticion('/postulaciones', { metodo: 'POST', cuerpo: { convocatoriaId, mensaje } }),
  mias: (estado) => peticion(conQuery('/postulaciones/mias', { estado })),
  detalle: (id) => peticion(`/postulaciones/${id}`),
  retirar: (id) => peticion(`/postulaciones/${id}/retirar`, { metodo: 'PATCH' }),
  bandeja: (convocatoriaId, filtros) => peticion(conQuery(`/convocatorias/${convocatoriaId}/postulaciones`, filtros)),
  cambiarEstado: (id, estado, comentario) => peticion(`/postulaciones/${id}/estado`, { metodo: 'PATCH', cuerpo: { estado, comentario } }),
  cambiarEstadoLote: (ids, estado) => peticion('/postulaciones/estado', { metodo: 'PATCH', cuerpo: { ids, estado } }),
  agregarNota: (id, texto) => peticion(`/postulaciones/${id}/notas`, { metodo: 'POST', cuerpo: { texto } }),
};
