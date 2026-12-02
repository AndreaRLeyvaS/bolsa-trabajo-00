// HU-3 · 3.4 Crear o editar una convocatoria
// Rutas: /empresa/convocatorias/nueva  y  /empresa/convocatorias/:id/editar
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { empresaApi } from '../../api/empresa.api';
import { useCatalogos } from '../../context/CatalogosContext';
import { aInputFecha } from '../../utils/formato';
import {
  Pagina, TituloPagina, Cargando, ErrorCarga, EtiquetaEstado, Campo, claseInput, tarjeta,
  botonPrimario, botonSecundario, useAviso, etiquetaCampo,
} from '../../componentes/comunes';

const VACIO = {
  puesto: '', descripcion: '', funciones: '', carreras: [], cicloMinimo: '', habilidades: '',
  modalidad: '', jornada: '', distrito: '', subvencion: '', duracionMeses: '', vacantes: '1', fechaCierre: '',
};

function validar(f) {
  const e = {};
  const hoy = new Date().toISOString().slice(0, 10);
  if (f.puesto.trim().length < 5) e.puesto = 'Ingresa el puesto (mínimo 5 caracteres).';
  if (f.descripcion.trim().length < 30) e.descripcion = 'La descripción debe tener al menos 30 caracteres.';
  if (!f.funciones.trim()) e.funciones = 'Ingresa al menos una función.';
  if (f.carreras.length === 0) e.carreras = 'Selecciona al menos una carrera.';
  if (!f.cicloMinimo) e.cicloMinimo = 'Selecciona el ciclo mínimo.';
  if (!f.modalidad) e.modalidad = 'Selecciona la modalidad.';
  if (!f.jornada) e.jornada = 'Selecciona la jornada.';
  if (!f.distrito) e.distrito = 'Selecciona el distrito.';
  if (!(Number(f.subvencion) >= 500)) e.subvencion = 'Ingresa la subvención mensual (mínimo S/ 500).';
  if (!(Number(f.duracionMeses) >= 1 && Number(f.duracionMeses) <= 24)) e.duracionMeses = 'De 1 a 24 meses.';
  if (!(Number(f.vacantes) >= 1 && Number(f.vacantes) <= 50)) e.vacantes = 'De 1 a 50 vacantes.';
  if (!f.fechaCierre) e.fechaCierre = 'Ingresa la fecha de cierre.';
  else if (f.fechaCierre < hoy) e.fechaCierre = 'No puede estar en el pasado.';
  return e;
}

export default function NuevaConvocatoria() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();
  const avisar = useAviso();
  const { carreras, ciclos, distritos, modalidades, jornadas } = useCatalogos();
  const [form, setForm] = useState(esEdicion ? null : VACIO);
  const [estadoActual, setEstadoActual] = useState('BORRADOR');
  const [errorCarga, setErrorCarga] = useState(null);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!esEdicion) return;
    empresaApi
      .convocatoria(id)
      .then((c) => {
        setEstadoActual(c.estado);
        setForm({
          ...VACIO,
          ...Object.fromEntries(Object.keys(VACIO).map((k) => [k, c[k] ?? ''])),
          funciones: c.funciones.join('\n'),
          habilidades: c.habilidades.join(', '),
          carreras: c.carreras,
          fechaCierre: aInputFecha(c.fechaCierre),
        });
      })
      .catch(setErrorCarga);
  }, [id, esEdicion]);

  const cambiar = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrores((x) => ({ ...x, [e.target.name]: undefined }));
  };

  const alternarCarrera = (valor) => {
    setForm((f) => ({ ...f, carreras: f.carreras.includes(valor) ? f.carreras.filter((c) => c !== valor) : [...f.carreras, valor] }));
    setErrores((x) => ({ ...x, carreras: undefined }));
  };

  const guardar = async (publicar) => {
    const errs = validar(form);
    setErrores(errs);
    if (Object.keys(errs).length) {
      avisar('Revisa los campos marcados.', 'error');
      return;
    }
    const datos = {
      ...form,
      funciones: form.funciones.split('\n').map((x) => x.trim()).filter(Boolean),
      habilidades: form.habilidades.split(',').map((x) => x.trim()).filter(Boolean),
      cicloMinimo: Number(form.cicloMinimo),
      subvencion: Number(form.subvencion),
      duracionMeses: Number(form.duracionMeses),
      vacantes: Number(form.vacantes),
    };
    setEnviando(true);
    try {
      if (esEdicion) {
        await empresaApi.actualizarConvocatoria(id, datos);
        if (publicar && estadoActual === 'BORRADOR') await empresaApi.cambiarEstado(id, 'PUBLICADA');
      } else {
        await empresaApi.crear({ ...datos, publicar });
      }
      avisar(publicar ? 'Convocatoria publicada.' : esEdicion ? 'Cambios guardados.' : 'Borrador guardado.');
      navigate('/empresa/convocatorias');
    } catch (err) {
      setErrores(err.errores ?? {});
      avisar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  if (errorCarga) return <Pagina><ErrorCarga error={errorCarga} /></Pagina>;
  if (!form) return <Pagina><Cargando /></Pagina>;
  if (estadoActual === 'CERRADA') {
    return <Pagina><ErrorCarga error={{ message: 'Una convocatoria cerrada ya no se puede editar. Puedes duplicarla.' }} /></Pagina>;
  }

  const input = (name, props = {}) => (
    <input id={name} name={name} value={form[name]} onChange={cambiar} className={claseInput(errores[name])} {...props} />
  );
  const listaCiclos = Array.from({ length: ciclos.max - ciclos.min + 1 }, (_, i) => ciclos.min + i);

  return (
    <Pagina ancho="max-w-[960px]">
      <TituloPagina
        titulo={esEdicion ? 'Editar convocatoria' : 'Nueva convocatoria'}
        subtitulo={esEdicion ? <span className="inline-flex items-center gap-2">Estado actual: <EtiquetaEstado estado={estadoActual} /></span> : 'Guárdala como borrador o publícala de inmediato.'}
      />

      <form onSubmit={(e) => e.preventDefault()} noValidate className="space-y-5">
        <section className={`${tarjeta} p-6 space-y-5`}>
          <h2 className="text-[16px] font-semibold text-[#123A5F]">El puesto</h2>
          <Campo id="puesto" etiqueta="Puesto" error={errores.puesto}>{input('puesto', { placeholder: 'Ej. Practicante de Desarrollo de Software' })}</Campo>
          <Campo id="descripcion" etiqueta="Descripción" error={errores.descripcion}>
            <textarea id="descripcion" name="descripcion" rows={4} value={form.descripcion} onChange={cambiar} className={`${claseInput(errores.descripcion)} h-auto py-2`} />
          </Campo>
          <Campo id="funciones" etiqueta="Funciones" error={errores.funciones} ayuda="Una función por línea.">
            <textarea id="funciones" name="funciones" rows={4} value={form.funciones} onChange={cambiar} className={`${claseInput(errores.funciones)} h-auto py-2`} />
          </Campo>
        </section>

        <section className={`${tarjeta} p-6 space-y-5`}>
          <h2 className="text-[16px] font-semibold text-[#123A5F]">Perfil buscado</h2>
          <div>
            <span className={etiquetaCampo}>Carreras a las que se dirige</span>
            <div className="flex flex-wrap gap-2">
              {carreras.map((c) => (
                <button
                  type="button"
                  key={c.valor}
                  onClick={() => alternarCarrera(c.valor)}
                  aria-pressed={form.carreras.includes(c.valor)}
                  className={`h-8 px-3 rounded text-[13px] font-semibold border ${form.carreras.includes(c.valor) ? 'bg-[#E6EEF5] border-[#123A5F] text-[#123A5F]' : 'border-[#DCE3EA] text-[#16212B]'}`}
                >
                  {c.etiqueta}
                </button>
              ))}
            </div>
            {errores.carreras && <p className="mt-1 text-xs text-[#B4322B]">{errores.carreras}</p>}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo id="cicloMinimo" etiqueta="Ciclo mínimo" error={errores.cicloMinimo}>
              <select id="cicloMinimo" name="cicloMinimo" value={form.cicloMinimo} onChange={cambiar} className={claseInput(errores.cicloMinimo)}>
                <option value="">Selecciona</option>
                {listaCiclos.map((c) => <option key={c} value={c}>Ciclo {c}</option>)}
              </select>
            </Campo>
            <Campo id="habilidades" etiqueta="Habilidades requeridas" error={errores.habilidades} ayuda="Separadas por comas.">
              {input('habilidades', { placeholder: 'Ej. SQL, Excel, React' })}
            </Campo>
          </div>
        </section>

        <section className={`${tarjeta} p-6 grid gap-5 sm:grid-cols-3`}>
          <h2 className="sm:col-span-3 text-[16px] font-semibold text-[#123A5F]">Condiciones</h2>
          <Campo id="modalidad" etiqueta="Modalidad" error={errores.modalidad}>
            <select id="modalidad" name="modalidad" value={form.modalidad} onChange={cambiar} className={claseInput(errores.modalidad)}>
              <option value="">Selecciona</option>
              {modalidades.map((m) => <option key={m.valor} value={m.valor}>{m.etiqueta}</option>)}
            </select>
          </Campo>
          <Campo id="jornada" etiqueta="Jornada" error={errores.jornada}>
            <select id="jornada" name="jornada" value={form.jornada} onChange={cambiar} className={claseInput(errores.jornada)}>
              <option value="">Selecciona</option>
              {jornadas.map((j) => <option key={j.valor} value={j.valor}>{j.etiqueta}</option>)}
            </select>
          </Campo>
          <Campo id="distrito" etiqueta="Distrito" error={errores.distrito}>
            <select id="distrito" name="distrito" value={form.distrito} onChange={cambiar} className={claseInput(errores.distrito)}>
              <option value="">Selecciona</option>
              {distritos.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Campo>
          <Campo id="subvencion" etiqueta="Subvención mensual (S/)" error={errores.subvencion}>{input('subvencion', { type: 'number', min: 500, step: 50 })}</Campo>
          <Campo id="duracionMeses" etiqueta="Duración (meses)" error={errores.duracionMeses}>{input('duracionMeses', { type: 'number', min: 1, max: 24 })}</Campo>
          <Campo id="vacantes" etiqueta="Vacantes" error={errores.vacantes}>{input('vacantes', { type: 'number', min: 1, max: 50 })}</Campo>
          <Campo id="fechaCierre" etiqueta="Fecha de cierre" error={errores.fechaCierre}>{input('fechaCierre', { type: 'date' })}</Campo>
        </section>

        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => navigate('/empresa/convocatorias')} className={botonSecundario}>Cancelar</button>
          {estadoActual === 'BORRADOR' ? (
            <>
              <button type="button" disabled={enviando} onClick={() => guardar(false)} className={botonSecundario}>Guardar borrador</button>
              <button type="button" disabled={enviando} onClick={() => guardar(true)} className={botonPrimario}>{enviando ? 'Guardando...' : 'Publicar'}</button>
            </>
          ) : (
            <button type="button" disabled={enviando} onClick={() => guardar(false)} className={botonPrimario}>{enviando ? 'Guardando...' : 'Guardar cambios'}</button>
          )}
        </div>
      </form>
    </Pagina>
  );
}
