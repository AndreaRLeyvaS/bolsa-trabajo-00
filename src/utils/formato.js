// Formatos de presentación (no son datos: los datos vienen de la API).

export const soles = (n) =>
  `S/ ${Number(n ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Fechas "solo día" (fecha de cierre, experiencias): se leen en UTC para no correr un día
export const fecha = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }) : '';

export const mesAnio = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es-PE', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';

export const fechaHora = (iso) =>
  iso ? new Date(iso).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

// "YYYY-MM-DD" para los <input type="date">
export const aInputFecha = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

export const iniciales = (nombre = '') =>
  nombre
    .replace(/S\.A\.C\.|S\.A\.A\.|S\.A\./g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

export function textoCierre(dias) {
  if (dias < 0) return 'Cerrada por fecha';
  if (dias === 0) return 'Cierra hoy';
  if (dias === 1) return 'Cierra mañana';
  return `Cierra en ${dias} días`;
}

export const hace = (iso) => {
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'ayer';
  return `hace ${dias} días`;
};
