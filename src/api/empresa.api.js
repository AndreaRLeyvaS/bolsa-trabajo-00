import { peticion, conQuery } from './cliente';

// HU-3 · Empresa y convocatorias (Andrea)
export const empresaApi = {
  mia: () => peticion('/empresas/me'),
  actualizar: (datos) => peticion('/empresas/me', { metodo: 'PUT', cuerpo: datos }),
  ficha: (id) => peticion(`/empresas/${id}`),
  misConvocatorias: (filtros) => peticion(conQuery('/empresas/me/convocatorias', filtros)),
  convocatoria: (id) => peticion(`/convocatorias/${id}`),
  crear: (datos) => peticion('/convocatorias', { metodo: 'POST', cuerpo: datos }),
  actualizarConvocatoria: (id, datos) => peticion(`/convocatorias/${id}`, { metodo: 'PUT', cuerpo: datos }),
  eliminarConvocatoria: (id) => peticion(`/convocatorias/${id}`, { metodo: 'DELETE' }),
  cambiarEstado: (id, estado) => peticion(`/convocatorias/${id}/estado`, { metodo: 'PATCH', cuerpo: { estado } }),
  duplicar: (id) => peticion(`/convocatorias/${id}/duplicar`, { metodo: 'POST' }),
};
