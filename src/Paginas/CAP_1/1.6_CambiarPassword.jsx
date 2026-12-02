// HU-1 · 1.6 Cambiar contraseña (cualquier usuario con sesión) — PUT /api/auth/password
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import {
  Pagina, TituloPagina, Campo, claseInput, tarjeta, botonPrimario, botonSecundario, useAviso,
} from '../../componentes/comunes';

const INICIAL = { passwordActual: '', passwordNueva: '', confirmarPassword: '' };

export default function CambiarPassword() {
  const navigate = useNavigate();
  const avisar = useAviso();
  const [form, setForm] = useState(INICIAL);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrores((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setMensaje({ tipo: '', texto: '' });
    // Validación en el front (la API vuelve a validar lo mismo)
    const errs = {};
    if (!form.passwordActual) errs.passwordActual = 'Ingresa tu contraseña actual.';
    if (form.passwordNueva.length < 8 || !/[A-Z]/.test(form.passwordNueva) || !/\d/.test(form.passwordNueva))
      errs.passwordNueva = 'Mínimo 8 caracteres, con una mayúscula y un número.';
    if (form.confirmarPassword !== form.passwordNueva) errs.confirmarPassword = 'Las contraseñas no coinciden.';
    setErrores(errs);
    if (Object.keys(errs).length) return;

    setEnviando(true);
    try {
      await authApi.cambiarPassword(form);
      setForm(INICIAL);
      setMensaje({ tipo: 'ok', texto: 'Tu contraseña se actualizó. Úsala la próxima vez que inicies sesión.' });
      avisar('Contraseña actualizada.');
    } catch (error) {
      setErrores(error.errores ?? {});
      setMensaje({ tipo: 'error', texto: error.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pagina ancho="max-w-[640px]">
      <TituloPagina titulo="Cambiar contraseña" subtitulo="Por seguridad te pedimos tu contraseña actual antes de cambiarla." />

      <form onSubmit={enviar} noValidate className={`${tarjeta} p-6 sm:p-8 space-y-5`}>
        {mensaje.texto && (
          <div
            role={mensaje.tipo === 'error' ? 'alert' : 'status'}
            className={`rounded-md border p-3 text-sm ${
              mensaje.tipo === 'ok'
                ? 'border-[#2F7D4F] bg-[#E3F2EA] text-[#2F7D4F]'
                : 'border-[#B4322B] bg-[#FBE9E7] text-[#B4322B]'
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <Campo id="passwordActual" etiqueta="Contraseña actual" error={errores.passwordActual}>
          <input id="passwordActual" name="passwordActual" type="password" value={form.passwordActual} onChange={cambiar}
            placeholder="Escribe tu contraseña actual" autoComplete="current-password" className={claseInput(errores.passwordActual)} />
        </Campo>

        <Campo id="passwordNueva" etiqueta="Nueva contraseña" error={errores.passwordNueva} ayuda="Mínimo 8 caracteres, con una mayúscula y un número.">
          <input id="passwordNueva" name="passwordNueva" type="password" value={form.passwordNueva} onChange={cambiar}
            placeholder="Escribe la nueva contraseña" autoComplete="new-password" className={claseInput(errores.passwordNueva)} />
        </Campo>

        <Campo id="confirmarPassword" etiqueta="Confirmar nueva contraseña" error={errores.confirmarPassword}>
          <input id="confirmarPassword" name="confirmarPassword" type="password" value={form.confirmarPassword} onChange={cambiar}
            placeholder="Repite la nueva contraseña" autoComplete="new-password" className={claseInput(errores.confirmarPassword)} />
        </Campo>

        <div className="flex flex-wrap justify-end gap-3 border-t border-[#DCE3EA] pt-5">
          <button type="button" onClick={() => navigate(-1)} className={botonSecundario}>
            Volver
          </button>
          <button type="submit" disabled={enviando} className={botonPrimario}>
            {enviando ? 'Guardando...' : 'Guardar contraseña'}
          </button>
        </div>
      </form>
    </Pagina>
  );
}
