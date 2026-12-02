import { peticion, conQuery } from './cliente';

// HU-4 · Catálogo (Ricardo)
export const catalogoApi = {
  buscar: (filtros) => peticion(conQuery('/catalogo', filtros)),
  detalle: (id) => peticion(`/catalogo/${id}`),
  resumen: () => peticion('/catalogo/resumen'),
  guardadas: () => peticion('/guardadas'),
  guardar: (id) => peticion(`/guardadas/${id}`, { metodo: 'PUT' }),
  quitar: (id) => peticion(`/guardadas/${id}`, { metodo: 'DELETE' }),
};
