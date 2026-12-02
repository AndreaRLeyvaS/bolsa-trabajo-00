// HU-2 · 2.1.1 Editar datos personales — GET y PUT /api/estudiantes/me
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { perfilApi } from '../../api/perfil.api';
import { useAuth } from '../../context/AuthContext';
import { useCatalogos } from '../../context/CatalogosContext';
import {
  Pagina, TituloPagina, Cargando, ErrorCarga, Campo, claseInput, tarjeta, botonPrimario, botonSecundario, useAviso, Avatar,
} from '../../componentes/comunes';

const CAMPOS = ['nombres', 'apellidos', 'carrera', 'ciclo', 'telefono', 'distrito', 'fotoUrl', 'resumen', 'linkedin', 'github', 'portafolio'];

function validar(f) {
  const e = {};
  if (f.nombres.trim().length < 2) e.nombres = 'Ingresa tus nombres.';
  if (f.apellidos.trim().length < 2) e.apellidos = 'Ingresa tus apellidos.';
  if (!f.carrera) e.carrera = 'Selecciona tu carrera.';
  if (!f.ciclo) e.ciclo = 'Selecciona tu ciclo.';
  if (f.telefono && !/^[0-9 ()+-]{7,20}$/.test(f.telefono)) e.telefono = 'Ingresa un teléfono válido.';
  if (f.resumen && (f.resumen.trim().length < 20 || f.resumen.length > 1000)) e.resumen = 'Entre 20 y 1000 caracteres.';
  for (const k of ['fotoUrl', 'linkedin', 'github', 'portafolio']) {
    if (f[k] && !/^https?:\/\/\S+$/.test(f[k])) e[k] = 'Ingresa un enlace que empiece con https://';
  }
  return e;
}

export default function MiPerfilEditar() {
  const navigate = useNavigate();
  const avisar = useAviso();
  const { refrescarUsuario } = useAuth();
  const { carreras, ciclos, distritos } = useCatalogos();
  const [form, setForm] = useState(null);
  const [errorCarga, setErrorCarga] = useState(null);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    perfilApi
      .mio()
      .then((p) => setForm(Object.fromEntries(CAMPOS.map((k) => [k, p[k] ?? '']))))
      .catch(setErrorCarga);
  }, []);

  const cambiar = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrores((x) => ({ ...x, [e.target.name]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    const errs = validar(form);
    setErrores(errs);
    if (Object.keys(errs).length) return;
    setEnviando(true);
    try {
      await perfilApi.actualizar({ ...form, ciclo: Number(form.ciclo) });
      await refrescarUsuario();
      avisar('Tu perfil se actualizó correctamente.');
      navigate('/estudiante/perfil');
    } catch (error) {
      setErrores(error.errores ?? {});
      avisar(error.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  if (errorCarga) return <Pagina><ErrorCarga error={errorCarga} /></Pagina>;
  if (!form) return <Pagina><Cargando /></Pagina>;

  const input = (name, props = {}) => (
    <input id={name} name={name} value={form[name]} onChange={cambiar} className={claseInput(errores[name])} {...props} />
  );
  const listaCiclos = Array.from({ length: ciclos.max - ciclos.min + 1 }, (_, i) => ciclos.min + i);

  return (
    <Pagina ancho="max-w-[900px]">
      <TituloPagina titulo="Editar mis datos" subtitulo="Los cambios se verán en tu perfil público." />
      <form onSubmit={enviar} noValidate className={`${tarjeta} p-6 space-y-6`}>
        <div className="flex items-center gap-4">
          <Avatar nombre={`${form.nombres} ${form.apellidos}`} url={/^https?:\/\//.test(form.fotoUrl) ? form.fotoUrl : null} tamano={72} redondo />
          <Campo id="fotoUrl" etiqueta="Foto (enlace a la imagen)" error={errores.fotoUrl} ayuda="Pega el enlace de una imagen pública (no se suben archivos)." className="flex-1">
            {input('fotoUrl', { placeholder: 'https://...' })}
          </Campo>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Campo id="nombres" etiqueta="Nombres" error={errores.nombres}>{input('nombres')}</Campo>
          <Campo id="apellidos" etiqueta="Apellidos" error={errores.apellidos}>{input('apellidos')}</Campo>
          <Campo id="carrera" etiqueta="Carrera" error={errores.carrera}>
            <select id="carrera" name="carrera" value={form.carrera} onChange={cambiar} className={claseInput(errores.carrera)}>
              <option value="">Selecciona</option>
              {carreras.map((c) => <option key={c.valor} value={c.valor}>{c.etiqueta}</option>)}
            </select>
          </Campo>
          <Campo id="ciclo" etiqueta="Ciclo" error={errores.ciclo}>
            <select id="ciclo" name="ciclo" value={form.ciclo} onChange={cambiar} className={claseInput(errores.ciclo)}>
              <option value="">Selecciona</option>
              {listaCiclos.map((c) => <option key={c} value={c}>Ciclo {c}</option>)}
            </select>
          </Campo>
          <Campo id="telefono" etiqueta="Teléfono" error={errores.telefono}>{input('telefono', { placeholder: '987 654 321' })}</Campo>
          <Campo id="distrito" etiqueta="Distrito" error={errores.distrito}>
            <select id="distrito" name="distrito" value={form.distrito} onChange={cambiar} className={claseInput(errores.distrito)}>
              <option value="">Sin especificar</option>
              {distritos.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Campo>
        </div>

        <Campo id="resumen" etiqueta="Resumen profesional" error={errores.resumen} ayuda={`${form.resumen.length}/1000 caracteres`}>
          <textarea id="resumen" name="resumen" rows={5} value={form.resumen} onChange={cambiar} className={`${claseInput(errores.resumen)} h-auto py-2`} />
        </Campo>

        <div className="grid gap-5 sm:grid-cols-3">
          <Campo id="linkedin" etiqueta="LinkedIn" error={errores.linkedin}>{input('linkedin', { placeholder: 'https://linkedin.com/in/...' })}</Campo>
          <Campo id="github" etiqueta="GitHub" error={errores.github}>{input('github', { placeholder: 'https://github.com/...' })}</Campo>
          <Campo id="portafolio" etiqueta="Portafolio" error={errores.portafolio}>{input('portafolio', { placeholder: 'https://...' })}</Campo>
        </div>

        <div className="flex justify-end gap-3 border-t border-[#DCE3EA] pt-5">
          <button type="button" onClick={() => navigate('/estudiante/perfil')} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={enviando} className={botonPrimario}>{enviando ? 'Guardando...' : 'Guardar cambios'}</button>
        </div>
      </form>
    </Pagina>
  );
}
