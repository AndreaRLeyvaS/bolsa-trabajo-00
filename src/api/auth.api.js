import { peticion } from './cliente';

export const authApi = {
  login: (correo, password) => peticion('/auth/login', { metodo: 'POST', cuerpo: { correo, password } }),
  registrarEstudiante: (datos) => peticion('/auth/registro/estudiante', { metodo: 'POST', cuerpo: datos }),
  registrarEmpresa: (datos) => peticion('/auth/registro/empresa', { metodo: 'POST', cuerpo: datos }),
  me: () => peticion('/auth/me'),
  logout: () => peticion('/auth/logout', { metodo: 'POST' }),
  cambiarPassword: (datos) => peticion('/auth/password', { metodo: 'PUT', cuerpo: datos }),
  solicitarRecuperacion: (correo) => peticion('/auth/recuperar', { metodo: 'POST', cuerpo: { correo } }),
  restablecer: (datos) => peticion('/auth/restablecer', { metodo: 'POST', cuerpo: datos }),
  catalogos: () => peticion('/catalogos'),
};
