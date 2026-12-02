import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import { useAuth, RUTA_INICIO } from '../../context/AuthContext';

const INICIAL = {
  nombres: '', apellidos: '', correo: '', carrera: '', ciclo: '',
  password: '', confirmarPassword: '', terminos: false,
};

// Validación en el cliente (la API vuelve a validar todo).
function validar(f) {
  const e = {};
  if (f.nombres.trim().length < 2) e.nombres = 'Ingresa tus nombres.';
  if (f.apellidos.trim().length < 2) e.apellidos = 'Ingresa tus apellidos.';
  if (!/^[^\s@]+@aloe\.ulima\.edu\.pe$/i.test(f.correo.trim()))
    e.correo = 'Usa tu correo institucional (@aloe.ulima.edu.pe).';
  if (!f.carrera) e.carrera = 'Selecciona tu carrera.';
  if (!f.ciclo) e.ciclo = 'Selecciona tu ciclo.';
  if (f.password.length < 8 || !/[A-Z]/.test(f.password) || !/\d/.test(f.password))
    e.password = 'Mínimo 8 caracteres, con una mayúscula y un número.';
  if (f.confirmarPassword !== f.password) e.confirmarPassword = 'Las contraseñas no coinciden.';
  if (!f.terminos) e.terminos = 'Debes aceptar los términos.';
  return e;
}

const claseInput = (error) =>
  `w-full p-2.5 border rounded focus:outline-none bg-white ${
    error ? 'border-[#B4322B] focus:border-[#B4322B]' : 'border-[#DCE3EA] focus:border-[#123A5F]'
  }`;

function Error({ texto }) {
  return texto ? <p className="mt-1 text-xs text-[#B4322B]">{texto}</p> : null;
}

export default function RegistroEstudiante() {
  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();
  const [form, setForm] = useState(INICIAL);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [catalogos, setCatalogos] = useState({ carreras: [], ciclos: { min: 1, max: 12 } });

  useEffect(() => {
    authApi.catalogos().then(setCatalogos).catch(() => setErrorGeneral('No se pudieron cargar las carreras.'));
  }, []);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setErrores((prev) => ({ ...prev, [name]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErrorGeneral('');
    const erroresCliente = validar(form);
    setErrores(erroresCliente);
    if (Object.keys(erroresCliente).length) return;

    setEnviando(true);
    try {
      const { terminos: _terminos, ...datos } = form;
      const sesion = await authApi.registrarEstudiante({ ...datos, ciclo: Number(datos.ciclo) });
      const usuario = iniciarSesion(sesion);
      navigate(RUTA_INICIO[usuario.rol], { replace: true });
    } catch (error) {
      setErrores(error.errores ?? {});
      setErrorGeneral(error.message);
    } finally {
      setEnviando(false);
    }
  };

  const ciclos = [];
  for (let c = catalogos.ciclos.min; c <= catalogos.ciclos.max; c++) ciclos.push(c);

  return (
    <div className="max-w-[800px] mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-[#123A5F] mb-4">
          Crea tu perfil de estudiante
        </h1>
        <p className="text-[#67757F]">
          Únete a PrácticaLima usando tu correo institucional y conecta con las mejores empresas.
        </p>
      </div>

      <div className="bg-white border border-[#DCE3EA] rounded-lg p-8 shadow-sm">
        {errorGeneral && (
          <div className="mb-6 rounded-md border border-[#B4322B] bg-[#B4322B]/10 p-3 text-xs text-[#B4322B]">
            {errorGeneral}
          </div>
        )}

        <form onSubmit={enviar} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="nombres" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Nombres</label>
              <input id="nombres" name="nombres" value={form.nombres} onChange={cambiar} type="text" placeholder="Ej. Juan" className={claseInput(errores.nombres)} />
              <Error texto={errores.nombres} />
            </div>
            <div>
              <label htmlFor="apellidos" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Apellidos</label>
              <input id="apellidos" name="apellidos" value={form.apellidos} onChange={cambiar} type="text" placeholder="Ej. Pérez García" className={claseInput(errores.apellidos)} />
              <Error texto={errores.apellidos} />
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="correo" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Correo institucional</label>
            <input id="correo" name="correo" value={form.correo} onChange={cambiar} type="email" placeholder="tucodigo@aloe.ulima.edu.pe" className={claseInput(errores.correo)} />
            {errores.correo ? <Error texto={errores.correo} /> : (
              <p className="text-xs text-[#67757F] mt-1">Solo se admiten correos con dominio @aloe.ulima.edu.pe</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="carrera" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Carrera</label>
              <select id="carrera" name="carrera" value={form.carrera} onChange={cambiar} className={claseInput(errores.carrera)}>
                <option value="">Selecciona tu carrera</option>
                {catalogos.carreras.map((c) => (
                  <option key={c.valor} value={c.valor}>{c.etiqueta}</option>
                ))}
              </select>
              <Error texto={errores.carrera} />
            </div>
            <div>
              <label htmlFor="ciclo" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Ciclo actual</label>
              <select id="ciclo" name="ciclo" value={form.ciclo} onChange={cambiar} className={claseInput(errores.ciclo)}>
                <option value="">Selecciona tu ciclo</option>
                {ciclos.map((c) => (
                  <option key={c} value={c}>Ciclo {c}</option>
                ))}
              </select>
              <Error texto={errores.ciclo} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Contraseña</label>
              <input id="password" name="password" value={form.password} onChange={cambiar} type="password" placeholder="Crea una contraseña" autoComplete="new-password" className={claseInput(errores.password)} />
              {errores.password ? <Error texto={errores.password} /> : (
                <p className="text-xs text-[#67757F] mt-1">Mínimo 8 caracteres, con una mayúscula y un número.</p>
              )}
            </div>
            <div>
              <label htmlFor="confirmarPassword" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Confirmar contraseña</label>
              <input id="confirmarPassword" name="confirmarPassword" value={form.confirmarPassword} onChange={cambiar} type="password" placeholder="Repite la contraseña" autoComplete="new-password" className={claseInput(errores.confirmarPassword)} />
              <Error texto={errores.confirmarPassword} />
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-start">
              <input id="terminos" name="terminos" checked={form.terminos} onChange={cambiar} type="checkbox" className="mt-1 mr-3 w-4 h-4 accent-[#123A5F]" />
              <label htmlFor="terminos" className="text-sm text-[#67757F]">
                Acepto los términos y condiciones de la Universidad de Lima para el uso de la bolsa de trabajo.
              </label>
            </div>
            <Error texto={errores.terminos} />
          </div>

          <div className="flex justify-end gap-4 border-t border-[#DCE3EA] pt-6">
            <Link to="/" className="px-6 py-3 border border-[#DCE3EA] bg-white text-[#67757F] rounded font-bold hover:bg-gray-50 transition">
              Cancelar
            </Link>
            <button type="submit" disabled={enviando} className="px-8 py-3 bg-[#123A5F] text-white rounded font-bold hover:bg-[#0C2A46] transition disabled:opacity-70 disabled:cursor-not-allowed">
              {enviando ? 'Creando cuenta...' : 'Crear mi cuenta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
