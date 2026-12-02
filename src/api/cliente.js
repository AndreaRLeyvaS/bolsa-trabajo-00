// Cliente HTTP único para hablar con la API. Todas las historias lo reutilizan.
// La URL viene de VITE_API_URL (archivo .env del front); no es un secreto.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const CLAVE_TOKEN = 'pl_token';

export const tokenStorage = {
  obtener: () => localStorage.getItem(CLAVE_TOKEN),
  guardar: (token) => localStorage.setItem(CLAVE_TOKEN, token),
  borrar: () => localStorage.removeItem(CLAVE_TOKEN),
};

export class ApiError extends Error {
  constructor(status, cuerpo) {
    super(cuerpo?.error ?? 'Ocurrió un error inesperado.');
    this.status = status;
    this.errores = cuerpo?.errores ?? {};
    this.datos = cuerpo ?? {};
  }
}

// Arma "?a=1&b=x,y" ignorando valores vacíos. Los arreglos se unen con comas.
export function conQuery(ruta, params = {}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) continue;
    qs.set(k, Array.isArray(v) ? v.join(',') : String(v));
  }
  const texto = qs.toString();
  return texto ? `${ruta}?${texto}` : ruta;
}

export async function peticion(ruta, { metodo = 'GET', cuerpo } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStorage.obtener();
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ApiError(0, { error: 'No se pudo conectar con el servidor. Intenta nuevamente.' });
  }

  if (respuesta.status === 204) return null;
  const datos = await respuesta.json().catch(() => null);

  // Token vencido o inválido (dura 8 h): se borra y se avisa a AuthContext
  if (respuesta.status === 401 && token && !ruta.startsWith('/auth/login')) {
    tokenStorage.borrar();
    window.dispatchEvent(new Event('sesion-expirada'));
  }
  if (!respuesta.ok) throw new ApiError(respuesta.status, datos);
  return datos;
}
