import { useCallback, useEffect, useState } from 'react';

// Carga datos de la API al montar la pantalla (y cuando cambian las dependencias).
// Devuelve { datos, cargando, error, recargar, setDatos }.
// Uso: const { datos, cargando, error } = useCarga(() => perfilApi.mio(), []);
export function useCarga(funcion, dependencias = []) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cargar = useCallback(funcion, dependencias);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setDatos(await cargar());
    } catch (e) {
      setError(e);
    } finally {
      setCargando(false);
    }
  }, [cargar]);

  useEffect(() => {
    let vigente = true; // evita actualizar si el usuario ya salió de la pantalla
    setCargando(true);
    setError(null);
    cargar()
      .then((d) => vigente && setDatos(d))
      .catch((e) => vigente && setError(e))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [cargar]);

  return { datos, cargando, error, recargar, setDatos };
}
