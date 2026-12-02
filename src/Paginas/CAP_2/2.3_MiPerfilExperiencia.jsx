// HU-2 · 2.3 Experiencia: registrar, editar y eliminar (ordenada cronológicamente por la API)
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { perfilApi } from '../../api/perfil.api';
import { useCarga } from '../../hooks/useCarga';
import { mesAnio, aInputFecha } from '../../utils/formato';
import {
  Pagina, TituloPagina, Cargando, ErrorCarga, EstadoVacio, DialogoConfirmacion, Campo, claseInput, tarjeta,
  botonPrimario, botonSecundario, useAviso,
} from '../../componentes/comunes';

const VACIO = { cargo: '', organizacion: '', fechaInicio: '', fechaFin: '', actual: false, descripcion: '' };

function validar(f) {
  const e = {};
  if (f.cargo.trim().length < 2) e.cargo = 'Ingresa el cargo.';
  if (f.organizacion.trim().length < 2) e.organizacion = 'Ingresa la organización.';
  if (!f.fechaInicio) e.fechaInicio = 'Ingresa la fecha de inicio.';
  else if (f.fechaInicio > new Date().toISOString().slice(0, 10)) e.fechaInicio = 'No puede estar en el futuro.';
  if (!f.actual && !f.fechaFin) e.fechaFin = 'Ingresa la fecha de fin o marca "Actualmente".';
  if (!f.actual && f.fechaFin && f.fechaFin < f.fechaInicio) e.fechaFin = 'Debe ser posterior al inicio.';
  if (f.descripcion.length > 600) e.descripcion = 'Máximo 600 caracteres.';
  return e;
}

export default function MiPerfilExperiencia() {
  const avisar = useAviso();
  const { datos: perfil, cargando, error, recargar } = useCarga(() => perfilApi.mio(), []);
  const [form, setForm] = useState(null); // null = formulario cerrado
  const [editando, setEditando] = useState(null);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [aEliminar, setAEliminar] = useState(null);

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setErrores((x) => ({ ...x, [name]: undefined }));
  };

  const abrir = (x) => {
    setEditando(x?.id ?? null);
    setErrores({});
    setForm(
      x
        ? { cargo: x.cargo, organizacion: x.organizacion, fechaInicio: aInputFecha(x.fechaInicio), fechaFin: aInputFecha(x.fechaFin), actual: !x.fechaFin, descripcion: x.descripcion ?? '' }
        : VACIO,
    );
  };

  const enviar = async (e) => {
    e.preventDefault();
    const errs = validar(form);
    setErrores(errs);
    if (Object.keys(errs).length) return;
    const datos = { ...form, fechaFin: form.actual ? null : form.fechaFin };
    setEnviando(true);
    try {
      if (editando) await perfilApi.actualizarExperiencia(editando, datos);
      else await perfilApi.crearExperiencia(datos);
      avisar(editando ? 'Experiencia actualizada.' : 'Experiencia agregada.');
      setForm(null);
      recargar();
    } catch (err) {
      setErrores(err.errores ?? {});
      avisar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  const eliminar = async () => {
    setEnviando(true);
    try {
      await perfilApi.eliminarExperiencia(aEliminar.id);
      avisar('Experiencia eliminada.');
      setAEliminar(null);
      recargar();
    } catch (err) {
      avisar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pagina ancho="max-w-[900px]">
      <TituloPagina
        titulo="Mi experiencia"
        subtitulo="Prácticas, trabajos, voluntariados o proyectos. Se ordenan de la más reciente a la más antigua."
        acciones={
          <>
            <Link to="/estudiante/perfil" className={botonSecundario}>Volver al perfil</Link>
            {!form && <button onClick={() => abrir(null)} className={botonPrimario}>Agregar experiencia</button>}
          </>
        }
      />

      {form && (
        <form onSubmit={enviar} noValidate className={`${tarjeta} p-6 mb-5 space-y-5`}>
          <h2 className="text-[16px] font-semibold text-[#123A5F]">{editando ? 'Editar experiencia' : 'Nueva experiencia'}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo id="cargo" etiqueta="Cargo" error={errores.cargo}>
              <input id="cargo" name="cargo" value={form.cargo} onChange={cambiar} className={claseInput(errores.cargo)} />
            </Campo>
            <Campo id="organizacion" etiqueta="Organización" error={errores.organizacion}>
              <input id="organizacion" name="organizacion" value={form.organizacion} onChange={cambiar} className={claseInput(errores.organizacion)} />
            </Campo>
            <Campo id="fechaInicio" etiqueta="Inicio" error={errores.fechaInicio}>
              <input id="fechaInicio" name="fechaInicio" type="date" value={form.fechaInicio} onChange={cambiar} className={claseInput(errores.fechaInicio)} />
            </Campo>
            <Campo id="fechaFin" etiqueta="Fin" error={errores.fechaFin}>
              <input id="fechaFin" name="fechaFin" type="date" value={form.fechaFin} onChange={cambiar} disabled={form.actual} className={claseInput(errores.fechaFin)} />
              <label className="mt-2 flex items-center gap-2 text-sm text-[#16212B]">
                <input type="checkbox" name="actual" checked={form.actual} onChange={cambiar} className="accent-[#123A5F]" />
                Actualmente trabajo aquí
              </label>
            </Campo>
          </div>
          <Campo id="descripcion" etiqueta="Descripción (opcional)" error={errores.descripcion} ayuda={`${form.descripcion.length}/600`}>
            <textarea id="descripcion" name="descripcion" rows={3} value={form.descripcion} onChange={cambiar} className={`${claseInput(errores.descripcion)} h-auto py-2`} />
          </Campo>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setForm(null)} className={botonSecundario}>Cancelar</button>
            <button type="submit" disabled={enviando} className={botonPrimario}>{enviando ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      )}

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} alReintentar={recargar} />}
      {perfil && perfil.experiencias.length === 0 && !form && (
        <EstadoVacio
          titulo="Aún no registras experiencia"
          texto="No necesitas haber trabajado antes: también cuentan proyectos de curso y voluntariados."
          accion={<button onClick={() => abrir(null)} className={botonPrimario}>Agregar experiencia</button>}
        />
      )}
      {perfil && perfil.experiencias.length > 0 && (
        <ul className="space-y-3">
          {perfil.experiencias.map((x) => (
            <li key={x.id} className={`${tarjeta} p-5 flex justify-between gap-4`}>
              <div>
                <p className="text-[16px] font-semibold text-[#16212B]">{x.cargo}</p>
                <p className="text-[14px] text-[#16212B]">{x.organizacion}</p>
                <p className="text-[13px] text-[#67757F]">{mesAnio(x.fechaInicio)} – {x.fechaFin ? mesAnio(x.fechaFin) : 'Actualidad'}</p>
                {x.descripcion && <p className="mt-2 text-[14px] text-[#16212B]">{x.descripcion}</p>}
              </div>
              <div className="flex gap-4 shrink-0 self-start">
                <button onClick={() => abrir(x)} className="text-[13px] font-semibold text-[#123A5F] hover:underline">Editar</button>
                <button onClick={() => setAEliminar(x)} className="text-[13px] font-semibold text-[#B4322B] hover:underline">Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <DialogoConfirmacion
        abierto={Boolean(aEliminar)}
        titulo="¿Eliminar experiencia?"
        mensaje={`Se eliminará "${aEliminar?.cargo}" en ${aEliminar?.organizacion}.`}
        textoConfirmar="Eliminar"
        peligro
        procesando={enviando}
        alConfirmar={eliminar}
        alCancelar={() => setAEliminar(null)}
      />
    </Pagina>
  );
}
