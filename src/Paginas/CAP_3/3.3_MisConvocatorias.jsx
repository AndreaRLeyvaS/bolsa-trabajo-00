// HU-3 · 3.3 Mis convocatorias: filtro por estado, búsqueda, n.º de postulantes y acciones del ciclo de vida
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { empresaApi } from '../../api/empresa.api';
import { useCarga } from '../../hooks/useCarga';
import { fecha, textoCierre } from '../../utils/formato';
import {
  Pagina, TituloPagina, Cargando, ErrorCarga, EstadoVacio, EtiquetaEstado, DialogoConfirmacion, tarjeta,
  botonPrimario, claseInput, useAviso,
} from '../../componentes/comunes';

const PESTANAS = [
  { valor: '', texto: 'Todas' },
  { valor: 'PUBLICADA', texto: 'Publicadas' },
  { valor: 'BORRADOR', texto: 'Borradores' },
  { valor: 'CERRADA', texto: 'Cerradas' },
];

// Qué pide confirmación y con qué texto
const ACCIONES = {
  publicar: { titulo: '¿Publicar convocatoria?', texto: 'Será visible en el catálogo y los estudiantes podrán postular.', boton: 'Publicar' },
  cerrar: { titulo: '¿Cerrar convocatoria?', texto: 'Dejará de recibir postulaciones. Esta acción no se puede deshacer.', boton: 'Cerrar', peligro: true },
  eliminar: { titulo: '¿Eliminar borrador?', texto: 'El borrador se eliminará definitivamente.', boton: 'Eliminar', peligro: true },
};

export default function MisConvocatorias() {
  const navigate = useNavigate();
  const avisar = useAviso();
  const [estado, setEstado] = useState('');
  const [texto, setTexto] = useState('');
  const [q, setQ] = useState('');
  const [pendiente, setPendiente] = useState(null); // { tipo, conv }
  const [procesando, setProcesando] = useState(false);

  // Búsqueda con una pequeña espera para no llamar a la API en cada tecla
  useEffect(() => {
    const t = setTimeout(() => setQ(texto.trim()), 350);
    return () => clearTimeout(t);
  }, [texto]);

  const { datos: lista, cargando, error, recargar } = useCarga(() => empresaApi.misConvocatorias({ estado, q }), [estado, q]);

  const confirmar = async () => {
    const { tipo, conv } = pendiente;
    setProcesando(true);
    try {
      if (tipo === 'publicar') await empresaApi.cambiarEstado(conv.id, 'PUBLICADA');
      if (tipo === 'cerrar') await empresaApi.cambiarEstado(conv.id, 'CERRADA');
      if (tipo === 'eliminar') await empresaApi.eliminarConvocatoria(conv.id);
      avisar({ publicar: 'Convocatoria publicada.', cerrar: 'Convocatoria cerrada.', eliminar: 'Borrador eliminado.' }[tipo]);
      setPendiente(null);
      recargar();
    } catch (err) {
      avisar(err.message, 'error');
    } finally {
      setProcesando(false);
    }
  };

  const duplicar = async (conv) => {
    try {
      const copia = await empresaApi.duplicar(conv.id);
      avisar('Se creó una copia como borrador.');
      navigate(`/empresa/convocatorias/${copia.id}/editar`);
    } catch (err) {
      avisar(err.message, 'error');
    }
  };

  const accion = pendiente && ACCIONES[pendiente.tipo];

  return (
    <Pagina>
      <TituloPagina
        titulo="Mis convocatorias"
        subtitulo="Crea, publica y cierra tus convocatorias. Revisa a los postulantes de cada una."
        acciones={<Link to="/empresa/convocatorias/nueva" className={botonPrimario}>Nueva convocatoria</Link>}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex gap-1 rounded-md bg-white border border-[#DCE3EA] p-1" role="tablist">
          {PESTANAS.map((p) => (
            <button
              key={p.valor}
              role="tab"
              aria-selected={estado === p.valor}
              onClick={() => setEstado(p.valor)}
              className={`h-8 px-3 rounded text-[13px] font-semibold ${estado === p.valor ? 'bg-[#123A5F] text-white' : 'text-[#16212B] hover:bg-[#F5F7FA]'}`}
            >
              {p.texto}
            </button>
          ))}
        </div>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar por puesto" className={`${claseInput()} max-w-xs`} aria-label="Buscar por puesto" />
      </div>

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} alReintentar={recargar} />}
      {lista && lista.length === 0 && (
        <EstadoVacio
          titulo={q || estado ? 'No hay convocatorias con esos filtros' : 'Aún no creas convocatorias'}
          texto={q || estado ? 'Prueba con otro estado o búsqueda.' : 'Crea tu primera convocatoria y publícala cuando esté lista.'}
          accion={!q && !estado && <Link to="/empresa/convocatorias/nueva" className={botonPrimario}>Nueva convocatoria</Link>}
        />
      )}
      {lista && lista.length > 0 && (
        <div className={`${tarjeta} overflow-x-auto`}>
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#F7F9FB] text-[12px] uppercase tracking-[0.06em] text-[#67757F]">
              <tr>
                <th className="px-5 py-3 font-semibold">Puesto</th>
                <th className="px-3 py-3 font-semibold">Estado</th>
                <th className="px-3 py-3 font-semibold">Cierre</th>
                <th className="px-3 py-3 font-semibold text-right">Postulantes</th>
                <th className="px-5 py-3 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE3EA]">
              {lista.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#123A5F]">{c.puesto}</p>
                    <p className="text-[13px] text-[#67757F]">{c.modalidadNombre} · {c.jornadaNombre} · {c.distrito}</p>
                  </td>
                  <td className="px-3 py-3"><EtiquetaEstado estado={c.estado} /></td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {fecha(c.fechaCierre)}
                    {c.estado === 'PUBLICADA' && <p className={`text-[12px] ${c.diasParaCierre < 0 ? 'text-[#B4322B]' : 'text-[#67757F]'}`}>{textoCierre(c.diasParaCierre)}</p>}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {c.estado === 'BORRADOR' ? (
                      <span className="text-[#67757F]">—</span>
                    ) : (
                      <Link to={`/empresa/convocatorias/${c.id}/postulantes`} className="font-bold text-[#123A5F] hover:underline tabular-nums">
                        {c.totalPostulaciones}
                      </Link>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap justify-end gap-x-4 gap-y-1 text-[13px] font-semibold">
                      {c.estado !== 'CERRADA' && <Link to={`/empresa/convocatorias/${c.id}/editar`} className="text-[#123A5F] hover:underline">Editar</Link>}
                      {c.estado === 'BORRADOR' && <button onClick={() => setPendiente({ tipo: 'publicar', conv: c })} className="text-[#2F7D4F] hover:underline">Publicar</button>}
                      {c.estado === 'PUBLICADA' && <button onClick={() => setPendiente({ tipo: 'cerrar', conv: c })} className="text-[#B7791F] hover:underline">Cerrar</button>}
                      <button onClick={() => duplicar(c)} className="text-[#123A5F] hover:underline">Duplicar</button>
                      {c.estado === 'BORRADOR' && <button onClick={() => setPendiente({ tipo: 'eliminar', conv: c })} className="text-[#B4322B] hover:underline">Eliminar</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DialogoConfirmacion
        abierto={Boolean(pendiente)}
        titulo={accion?.titulo}
        mensaje={pendiente && `${pendiente.conv.puesto}. ${accion.texto}`}
        textoConfirmar={accion?.boton}
        peligro={accion?.peligro}
        procesando={procesando}
        alConfirmar={confirmar}
        alCancelar={() => setPendiente(null)}
      />
    </Pagina>
  );
}
