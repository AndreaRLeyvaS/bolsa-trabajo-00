import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../api/auth.api';

const claseInput = (error) =>
  `w-full p-2.5 border rounded focus:outline-none ${
    error ? 'border-[#B4322B] focus:border-[#B4322B]' : 'border-[#DCE3EA] focus:border-[#123A5F]'
  }`;

function Error({ texto }) {
  return texto ? <p className="mt-1 text-xs text-[#B4322B]">{texto}</p> : null;
}

export default function RecuperarPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Si se abre /recuperar?token=..., se va directo al paso 3
  const [token, setToken] = useState(params.get('token') ?? '');
  const [paso, setPaso] = useState(params.get('token') ? 3 : 1);

  const [correo, setCorreo] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [tokenSimulado, setTokenSimulado] = useState('');

  const solicitar = async (e) => {
    e.preventDefault();
    setErrores({});
    setErrorGeneral('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setErrores({ correo: 'Ingresa un correo válido.' });
      return;
    }
    setEnviando(true);
    try {
      const respuesta = await authApi.solicitarRecuperacion(correo.trim());
      setTokenSimulado(respuesta.tokenSimulado ?? '');
      setPaso(2);
    } catch (error) {
      setErrores(error.errores);
      setErrorGeneral(error.message);
    } finally {
      setEnviando(false);
    }
  };

  const restablecer = async (e) => {
    e.preventDefault();
    setErrorGeneral('');
    const errs = {};
    if (passwordNueva.length < 8 || !/[A-Z]/.test(passwordNueva) || !/\d/.test(passwordNueva))
      errs.passwordNueva = 'Mínimo 8 caracteres, con una mayúscula y un número.';
    if (confirmarPassword !== passwordNueva) errs.confirmarPassword = 'Las contraseñas no coinciden.';
    setErrores(errs);
    if (Object.keys(errs).length) return;

    setEnviando(true);
    try {
      await authApi.restablecer({ token, passwordNueva, confirmarPassword });
      setPaso(4);
    } catch (error) {
      setErrores(error.errores);
      setErrorGeneral(error.errores?.token ?? error.message);
    } finally {
      setEnviando(false);
    }
  };

  const alerta = errorGeneral && (
    <div className="mb-5 rounded-md border border-[#B4322B] bg-[#B4322B]/10 p-3 text-xs text-[#B4322B]">
      {errorGeneral}
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="w-full max-w-md bg-white border border-[#DCE3EA] rounded-lg p-8 shadow-sm">

        {/* PASO 1: Ingreso de correo */}
        {paso === 1 && (
          <>
            <h2 className="text-2xl font-bold text-[#123A5F] mb-3">¿Olvidaste tu contraseña?</h2>
            <p className="text-sm text-[#67757F] mb-6">
              Ingresa el correo electrónico asociado a tu cuenta y te enviaremos un enlace para restablecerla.
            </p>
            {alerta}
            <form onSubmit={solicitar} noValidate>
              <div className="mb-5">
                <label htmlFor="correo" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Correo electrónico</label>
                <input id="correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="tucodigo@aloe.ulima.edu.pe" className={claseInput(errores.correo)} />
                <Error texto={errores.correo} />
              </div>
              <button type="submit" disabled={enviando} className="w-full bg-[#123A5F] text-white py-2.5 rounded font-bold hover:bg-[#0C2A46] transition disabled:opacity-70">
                {enviando ? 'Enviando...' : 'Enviar enlace de recuperación'}
              </button>
            </form>
            <div className="mt-6 text-center">
              <Link to="/login" className="text-sm font-semibold text-[#123A5F] hover:underline">Volver al inicio de sesión</Link>
            </div>
          </>
        )}

        {/* PASO 2: Mensaje de confirmación */}
        {paso === 2 && (
          <div className="text-center">
            <div className="w-16 h-16 bg-[#F7F9FB] border border-[#DCE3EA] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">✉️</span>
            </div>
            <h2 className="text-2xl font-bold text-[#123A5F] mb-3">Revisa tu correo</h2>
            <p className="text-sm text-[#67757F] mb-6">
              Si el correo está registrado, te enviamos un enlace de recuperación. Es válido por 30 minutos.
            </p>
            {/* El proyecto no envía correos reales: la API devuelve el token para simular el enlace */}
            {tokenSimulado && (
              <button
                onClick={() => { setToken(tokenSimulado); setPaso(3); }}
                className="w-full bg-[#F7F9FB] border border-[#DCE3EA] text-[#123A5F] py-2.5 rounded font-bold hover:bg-gray-100 transition"
              >
                [Simular clic en el enlace del correo]
              </button>
            )}
          </div>
        )}

        {/* PASO 3: Crear nueva contraseña */}
        {paso === 3 && (
          <>
            <h2 className="text-2xl font-bold text-[#123A5F] mb-3">Crea una nueva contraseña</h2>
            <p className="text-sm text-[#67757F] mb-6">Mínimo 8 caracteres, con una mayúscula y un número.</p>
            {alerta}
            <form onSubmit={restablecer} noValidate>
              <div className="mb-4">
                <label htmlFor="passwordNueva" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Nueva contraseña</label>
                <input id="passwordNueva" type="password" value={passwordNueva} onChange={(e) => setPasswordNueva(e.target.value)} placeholder="Escribe la nueva contraseña" autoComplete="new-password" className={claseInput(errores.passwordNueva)} />
                <Error texto={errores.passwordNueva} />
              </div>
              <div className="mb-6">
                <label htmlFor="confirmarPassword" className="block text-xs font-bold text-[#67757F] uppercase mb-1">Confirmar contraseña</label>
                <input id="confirmarPassword" type="password" value={confirmarPassword} onChange={(e) => setConfirmarPassword(e.target.value)} placeholder="Repite la nueva contraseña" autoComplete="new-password" className={claseInput(errores.confirmarPassword)} />
                <Error texto={errores.confirmarPassword} />
              </div>
              <button type="submit" disabled={enviando} className="w-full bg-[#123A5F] text-white py-2.5 rounded font-bold hover:bg-[#0C2A46] transition disabled:opacity-70">
                {enviando ? 'Guardando...' : 'Restablecer contraseña'}
              </button>
            </form>
          </>
        )}

        {/* PASO 4: Listo */}
        {paso === 4 && (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[#123A5F] mb-3">Contraseña actualizada</h2>
            <p className="text-sm text-[#67757F] mb-6">Ya puedes iniciar sesión con tu nueva contraseña.</p>
            <button onClick={() => navigate('/login')} className="w-full bg-[#123A5F] text-white py-2.5 rounded font-bold hover:bg-[#0C2A46] transition">
              Ir a iniciar sesión
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
