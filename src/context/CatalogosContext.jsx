import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth.api';

// Carreras, distritos, modalidades, estados... vienen de GET /api/catalogos
// una sola vez y quedan disponibles para toda la app.
const CatalogosContext = createContext(null);

const VACIO = {
  carreras: [], ciclos: { min: 1, max: 12 }, sectores: [], tamanos: [], distritos: [],
  modalidades: [], jornadas: [], niveles: [], estadosConvocatoria: [], estadosPostulacion: [],
};

export function CatalogosProvider({ children }) {
  const [catalogos, setCatalogos] = useState(VACIO);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    let cancelado = false;
    let intento = 0;
    let espera;
    // Si la API todavía no responde (por ejemplo, Render "despertando" el servidor
    // gratuito), se vuelve a intentar unas veces en lugar de dejar los <select> vacíos.
    const cargar = () => {
      authApi
        .catalogos()
        .then((datos) => {
          if (cancelado) return;
          setCatalogos(datos);
          setListo(true);
        })
        .catch(() => {
          if (cancelado) return;
          intento += 1;
          if (intento < 6) espera = setTimeout(cargar, Math.min(2000 * intento, 10000));
          else setListo(true);
        });
    };
    cargar();
    return () => {
      cancelado = true;
      clearTimeout(espera);
    };
  }, []);

  // Texto de una clave: etiqueta('carreras', 'sistemas') -> "Ingeniería de Sistemas"
  const etiqueta = (lista, valor) => catalogos[lista]?.find?.((o) => o.valor === valor)?.etiqueta ?? valor;

  return <CatalogosContext.Provider value={{ ...catalogos, listo, etiqueta }}>{children}</CatalogosContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalogos() {
  return useContext(CatalogosContext);
}
