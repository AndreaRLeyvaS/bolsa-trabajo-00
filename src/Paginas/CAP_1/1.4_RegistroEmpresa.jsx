import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import { useAuth, RUTA_INICIO } from '../../context/AuthContext';

const INICIAL = {
  razonSocial: '', ruc: '', sector: '', tamano: '', correo: '', telefono: '',
  password: '', confirmarPassword: '', terminos: false,
};

function validar(f) {
  const e = {};
  if (f.razonSocial.trim().length < 3) e.razonSocial = 'Ingresa la razón social.';
  if (!/^(10|15|17|20)\d{9}$/.test(f.ruc.trim())) e.ruc = 'El RUC debe tener 11 dígitos y empezar con 10, 15, 17 o 20.';
  if (!f.sector) e.sector = 'Selecciona un sector.';
  if (!f.tamano) e.tamano = 'Selecciona el tamaño.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo.trim())) e.correo = 'Ingresa un correo válido.';
  if (!/^[0-9 ()+-]{7,20}$/.test(f.telefono.trim())) e.telefono = 'Ingresa un teléfono válido.';
  if (f.password.length < 8 || !/[A-Z]/.test(f.password) || !/\d/.test(f.password))
    e.password = 'Mínimo 8 caracteres, con una mayúscula y un número.';
  if (f.confirmarPassword !== f.password) e.confirmarPassword = 'Las contraseñas no coinciden.';
  if (!f.terminos) e.terminos = 'Debes aceptar los términos.';
  return e;
}

const claseInput = (error) =>
  `w-full p-2.5 border rounded focus:outline-none bg-white ${
    error ? 'border-[#B4322B] focus:border-[#B4322B]' : 'border-gray-300 focus:border-[#1A2B4C]'
  }`;

function Error({ texto }) {
  return texto ? <p className="mt-1 text-xs text-[#B4322B]">{texto}</p> : null;
}

function Campo({ id, etiqueta, error, ayuda, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-gray-700 mb-1">{etiqueta}</label>
      {children}
      {error ? <Error texto={error} /> : ayuda && <p className="text-xs text-gray-500 mt-1">{ayuda}</p>}
    </div>
  );
}

export default function RegistroEmpresa() {
  const navigate = useNavigate();
  const { iniciarSesion } = useAuth();
  const [form, setForm] = useState(INICIAL);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [catalogos, setCatalogos] = useState({ sectores: [], tamanos: [] });

  useEffect(() => {
    authApi.catalogos().then(setCatalogos).catch(() => setErrorGeneral('No se pudieron cargar los sectores.'));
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
      const sesion = await authApi.registrarEmpresa(datos);
      const usuario = iniciarSesion(sesion);
      navigate(RUTA_INICIO[usuario.rol], { replace: true });
    } catch (error) {
      setErrores(error.errores ?? {});
      setErrorGeneral(error.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-16">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">

        {/* Columna Izquierda: Texto y Card Informativa */}
        <div className="md:col-span-4">
          <h1 className="text-4xl font-bold text-[#1A2B4C] mb-4">
            Registra tu empresa
          </h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Publica convocatorias de prácticas y recibe postulaciones de estudiantes filtradas por carrera y ciclo.
          </p>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xs font-bold text-[#1A2B4C] uppercase tracking-wider mb-2">
              ¿Cómo funciona?
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>1. Registras tu empresa con su RUC (no se puede repetir).</li>
              <li>2. Tu cuenta queda activa al instante: ya puedes crear convocatorias como borrador o publicarlas.</li>
              <li>3. Revisas a los postulantes y cambias su estado; el estudiante lo ve en su cuenta.</li>
            </ul>
          </div>
        </div>

        {/* Columna Derecha: Formulario */}
        <div className="md:col-span-8">
          <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm">
            {errorGeneral && (
              <div className="mb-6 rounded-md border border-[#B4322B] bg-[#B4322B]/10 p-3 text-xs text-[#B4322B]">
                {errorGeneral}
              </div>
            )}

            <form onSubmit={enviar} noValidate>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-5">
                Datos de la empresa
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <Campo id="razonSocial" etiqueta="Razón social" error={errores.razonSocial}>
                  <input id="razonSocial" name="razonSocial" value={form.razonSocial} onChange={cambiar} type="text" placeholder="Ej. Consultora Andes Perú S.A.C." className={claseInput(errores.razonSocial)} />
                </Campo>
                <Campo id="ruc" etiqueta="RUC" error={errores.ruc} ayuda="11 dígitos.">
                  <input id="ruc" name="ruc" value={form.ruc} onChange={cambiar} type="text" inputMode="numeric" maxLength={11} placeholder="Ej. 20548712936" className={claseInput(errores.ruc)} />
                </Campo>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                <Campo id="sector" etiqueta="Sector" error={errores.sector}>
                  <select id="sector" name="sector" value={form.sector} onChange={cambiar} className={claseInput(errores.sector)}>
                    <option value="">Selecciona el sector</option>
                    {catalogos.sectores.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Campo>
                <Campo id="tamano" etiqueta="Tamaño" error={errores.tamano}>
                  <select id="tamano" name="tamano" value={form.tamano} onChange={cambiar} className={claseInput(errores.tamano)}>
                    <option value="">Selecciona el tamaño</option>
                    {catalogos.tamanos.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Campo>
              </div>

              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-5 mt-8">
                Contacto y acceso
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <Campo id="correo" etiqueta="Correo de contacto" error={errores.correo}>
                  <input id="correo" name="correo" value={form.correo} onChange={cambiar} type="email" placeholder="Ej. practicas@tuempresa.com.pe" className={claseInput(errores.correo)} />
                </Campo>
                <Campo id="telefono" etiqueta="Teléfono" error={errores.telefono}>
                  <input id="telefono" name="telefono" value={form.telefono} onChange={cambiar} type="tel" placeholder="Ej. (01) 415 8820" className={claseInput(errores.telefono)} />
                </Campo>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <Campo id="password" etiqueta="Contraseña" error={errores.password} ayuda="Mínimo 8 caracteres, con una mayúscula y un número.">
                  <input id="password" name="password" value={form.password} onChange={cambiar} type="password" placeholder="Crea una contraseña" autoComplete="new-password" className={claseInput(errores.password)} />
                </Campo>
                <Campo id="confirmarPassword" etiqueta="Confirmar contraseña" error={errores.confirmarPassword}>
                  <input id="confirmarPassword" name="confirmarPassword" value={form.confirmarPassword} onChange={cambiar} type="password" placeholder="Repite la contraseña" autoComplete="new-password" className={claseInput(errores.confirmarPassword)} />
                </Campo>
              </div>

              <div className="mt-6 mb-8">
                <div className="flex items-start">
                  <input id="terminos" name="terminos" checked={form.terminos} onChange={cambiar} type="checkbox" className="mt-1 mr-3 w-4 h-4 accent-[#1A2B4C]" />
                  <label htmlFor="terminos" className="text-sm text-gray-700">
                    Declaro que represento a la empresa y acepto los términos del servicio.
                  </label>
                </div>
                <Error texto={errores.terminos} />
              </div>

              <div className="flex justify-end items-center gap-4 border-t border-gray-100 pt-6">
                <Link to="/" className="px-6 py-3 border border-gray-300 bg-white text-gray-700 rounded font-medium hover:bg-gray-50 transition">
                  Cancelar
                </Link>
                <button type="submit" disabled={enviando} className="px-8 py-3 bg-[#1A2B4C] text-white rounded font-bold hover:bg-[#121e36] transition w-[60%] sm:w-auto text-center disabled:opacity-70 disabled:cursor-not-allowed">
                  {enviando ? 'Registrando...' : 'Registrar mi empresa'}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
