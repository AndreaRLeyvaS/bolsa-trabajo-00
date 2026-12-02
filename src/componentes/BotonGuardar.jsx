// HU-4 · Botón para guardar / quitar una convocatoria de la lista personal.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogoApi } from '../api/catalogo.api';
import { useAuth } from '../context/AuthContext';
import { useAviso } from './comunes';

export default function BotonGuardar({ conv, alCambiar }) {
  const { usuario } = useAuth();
  const avisar = useAviso();
  const [guardada, setGuardada] = useState(Boolean(conv.guardada));
  const [ocupado, setOcupado] = useState(false);

  if (usuario?.rol !== 'ESTUDIANTE') {
    if (usuario) return null;
    return <Link to="/login" className="text-[13px] font-semibold text-[#123A5F] hover:underline">Guardar</Link>;
  }

  const alternar = async () => {
    setOcupado(true);
    try {
      if (guardada) await catalogoApi.quitar(conv.id);
      else await catalogoApi.guardar(conv.id);
      setGuardada(!guardada);
      avisar(guardada ? 'Se quitó de tus guardadas.' : 'Convocatoria guardada.');
      alCambiar?.(!guardada);
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <button
      onClick={alternar}
      disabled={ocupado}
      aria-pressed={guardada}
      className={`h-8 px-3 rounded border text-[13px] font-semibold ${guardada ? 'bg-[#E6EEF5] border-[#123A5F] text-[#123A5F]' : 'border-[#DCE3EA] text-[#16212B] hover:bg-[#F5F7FA]'}`}
    >
      {guardada ? '★ Guardada' : '☆ Guardar'}
    </button>
  );
}

