// HU-4 · 4.3 Lista personal de convocatorias guardadas — GET /api/guardadas
import { Link } from 'react-router-dom';
import { catalogoApi } from '../../api/catalogo.api';
import { useCarga } from '../../hooks/useCarga';
import { Pagina, TituloPagina, Cargando, ErrorCarga, EstadoVacio, TarjetaConvocatoria, botonPrimario } from '../../componentes/comunes';
import BotonGuardar from '../../componentes/BotonGuardar';

export default function ConvocatoriasGuardadas() {
  const { datos: lista, cargando, error, recargar, setDatos } = useCarga(() => catalogoApi.guardadas(), []);

  // Al quitarla, desaparece de la lista sin recargar
  const alCambiar = (id) => (sigueGuardada) => {
    if (!sigueGuardada) setDatos((l) => l.filter((c) => c.id !== id));
  };

  return (
    <Pagina>
      <TituloPagina titulo="Convocatorias guardadas" subtitulo="Tu lista para revisar con calma antes de postular." />
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} alReintentar={recargar} />}
      {lista && lista.length === 0 && (
        <EstadoVacio
          titulo="No tienes convocatorias guardadas"
          texto="Usa el botón Guardar en el catálogo para armar tu lista."
          accion={<Link to="/convocatorias" className={botonPrimario}>Ir al catálogo</Link>}
        />
      )}
      {lista && lista.length > 0 && (
        <div className="space-y-3">
          {lista.map((c) => <TarjetaConvocatoria key={c.id} conv={c} accion={<BotonGuardar conv={{ ...c, guardada: true }} alCambiar={alCambiar(c.id)} />} />)}
        </div>
      )}
    </Pagina>
  );
}
