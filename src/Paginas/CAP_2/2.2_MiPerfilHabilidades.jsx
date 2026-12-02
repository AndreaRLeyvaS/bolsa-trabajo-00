// HU-2 · 2.2 Habilidades: registrar, editar y eliminar con nivel de dominio
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { perfilApi } from '../../api/perfil.api';
import { useCarga } from '../../hooks/useCarga';
import { useCatalogos } from '../../context/CatalogosContext';
import {
  Pagina, TituloPagina, Cargando, ErrorCarga, EstadoVacio, DialogoConfirmacion, Campo, claseInput, tarjeta,
  botonPrimario, botonSecundario, useAviso,
} from '../../componentes/comunes';

const VACIO = { nombre: '', nivel: '' };

export default function MiPerfilHabilidades() {
  const avisar = useAviso();
  const { niveles } = useCatalogos();
  const { datos: perfil, cargando, error, recargar } = useCarga(() => perfilApi.mio(), []);
  const [form, setForm] = useState(VACIO);
  const [editando, setEditando] = useState(null); // id en edición
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [aEliminar, setAEliminar] = useState(null);

  const cambiar = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrores((x) => ({ ...x, [e.target.name]: undefined }));
  };

  const empezarEdicion = (h) => {
    setEditando(h.id);
    setForm({ nombre: h.nombre, nivel: h.nivel });
    setErrores({});
  };

  const cancelar = () => {
    setEditando(null);
    setForm(VACIO);
    setErrores({});
  };

  const enviar = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.nombre.trim().length < 2) errs.nombre = 'Ingresa una habilidad.';
    if (!form.nivel) errs.nivel = 'Selecciona un nivel.';
    setErrores(errs);
    if (Object.keys(errs).length) return;
    setEnviando(true);
    try {
      if (editando) await perfilApi.actualizarHabilidad(editando, form);
      else await perfilApi.crearHabilidad(form);
      avisar(editando ? 'Habilidad actualizada.' : 'Habilidad agregada.');
      cancelar();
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
      await perfilApi.eliminarHabilidad(aEliminar.id);
      avisar('Habilidad eliminada.');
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
        titulo="Mis habilidades"
        subtitulo="Indica tu nivel de dominio. Las empresas ven cuáles coinciden con lo que piden."
        acciones={<Link to="/estudiante/perfil" className={botonSecundario}>Volver al perfil</Link>}
      />

      <form onSubmit={enviar} noValidate className={`${tarjeta} p-5 grid gap-4 sm:grid-cols-[1fr_200px_auto] items-start`}>
        <Campo id="nombre" etiqueta={editando ? 'Editar habilidad' : 'Nueva habilidad'} error={errores.nombre}>
          <input id="nombre" name="nombre" value={form.nombre} onChange={cambiar} placeholder="Ej. SQL, Excel, React" className={claseInput(errores.nombre)} />
        </Campo>
        <Campo id="nivel" etiqueta="Nivel" error={errores.nivel}>
          <select id="nivel" name="nivel" value={form.nivel} onChange={cambiar} className={claseInput(errores.nivel)}>
            <option value="">Selecciona</option>
            {niveles.map((n) => <option key={n.valor} value={n.valor}>{n.etiqueta}</option>)}
          </select>
        </Campo>
        <div className="flex gap-2 sm:mt-[22px]">
          {editando && <button type="button" onClick={cancelar} className={botonSecundario}>Cancelar</button>}
          <button type="submit" disabled={enviando} className={botonPrimario}>{editando ? 'Guardar' : 'Agregar'}</button>
        </div>
      </form>

      <div className="mt-5">
        {cargando && <Cargando />}
        {error && <ErrorCarga error={error} alReintentar={recargar} />}
        {perfil && perfil.habilidades.length === 0 && (
          <EstadoVacio titulo="Aún no registras habilidades" texto="Agrega al menos tres para completar tu perfil." />
        )}
        {perfil && perfil.habilidades.length > 0 && (
          <ul className={`${tarjeta} divide-y divide-[#DCE3EA]`}>
            {perfil.habilidades.map((h) => (
              <li key={h.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-[15px] font-medium text-[#16212B]">{h.nombre}</p>
                  <p className="text-[13px] text-[#67757F]">{niveles.find((n) => n.valor === h.nivel)?.etiqueta ?? h.nivel}</p>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => empezarEdicion(h)} className="text-[13px] font-semibold text-[#123A5F] hover:underline">Editar</button>
                  <button onClick={() => setAEliminar(h)} className="text-[13px] font-semibold text-[#B4322B] hover:underline">Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <DialogoConfirmacion
        abierto={Boolean(aEliminar)}
        titulo="¿Eliminar habilidad?"
        mensaje={`Se quitará "${aEliminar?.nombre}" de tu perfil.`}
        textoConfirmar="Eliminar"
        peligro
        procesando={enviando}
        alConfirmar={eliminar}
        alCancelar={() => setAEliminar(null)}
      />
    </Pagina>
  );
}
