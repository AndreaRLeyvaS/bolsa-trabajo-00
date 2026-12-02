// HU-3 · 3.1.2 Editar perfil institucional — GET y PUT /api/empresas/me
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { empresaApi } from '../../api/empresa.api';
import { useAuth } from '../../context/AuthContext';
import { useCatalogos } from '../../context/CatalogosContext';
import {
  Pagina, TituloPagina, Cargando, ErrorCarga, Campo, claseInput, tarjeta, botonPrimario, botonSecundario, useAviso,
} from '../../componentes/comunes';

const CAMPOS = ['razonSocial', 'sector', 'tamano', 'telefono', 'distrito', 'descripcion', 'sitioWeb', 'logoUrl'];

function validar(f) {
  const e = {};
  if (f.razonSocial.trim().length < 3) e.razonSocial = 'Ingresa la razón social.';
  if (!f.sector) e.sector = 'Selecciona un sector.';
  if (!f.tamano) e.tamano = 'Selecciona el tamaño.';
  if (!/^[0-9 ()+-]{7,20}$/.test(f.telefono)) e.telefono = 'Ingresa un teléfono válido.';
  if (f.descripcion && (f.descripcion.trim().length < 30 || f.descripcion.length > 1500)) e.descripcion = 'Entre 30 y 1500 caracteres.';
  for (const k of ['sitioWeb', 'logoUrl']) if (f[k] && !/^https?:\/\/\S+$/.test(f[k])) e[k] = 'Debe empezar con https://';
  return e;
}

export default function EditarPerfilEmpresa() {
  const navigate = useNavigate();
  const avisar = useAviso();
  const { refrescarUsuario } = useAuth();
  const { sectores, tamanos, distritos } = useCatalogos();
  const [form, setForm] = useState(null);
  const [ruc, setRuc] = useState('');
  const [errorCarga, setErrorCarga] = useState(null);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    empresaApi
      .mia()
      .then((e) => {
        setRuc(e.ruc);
        setForm(Object.fromEntries(CAMPOS.map((k) => [k, e[k] ?? ''])));
      })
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
      await empresaApi.actualizar(form);
      await refrescarUsuario();
      avisar('El perfil de la empresa se actualizó.');
      navigate('/empresa/perfil');
    } catch (err) {
      setErrores(err.errores ?? {});
      avisar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  if (errorCarga) return <Pagina><ErrorCarga error={errorCarga} /></Pagina>;
  if (!form) return <Pagina><Cargando /></Pagina>;

  const select = (name, opciones, vacio) => (
    <select id={name} name={name} value={form[name]} onChange={cambiar} className={claseInput(errores[name])}>
      <option value="">{vacio}</option>
      {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <Pagina ancho="max-w-[900px]">
      <TituloPagina titulo="Editar perfil de la empresa" />
      <form onSubmit={enviar} noValidate className={`${tarjeta} p-6 space-y-5`}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo id="razonSocial" etiqueta="Razón social" error={errores.razonSocial}>
            <input id="razonSocial" name="razonSocial" value={form.razonSocial} onChange={cambiar} className={claseInput(errores.razonSocial)} />
          </Campo>
          <Campo id="ruc" etiqueta="RUC" ayuda="El RUC no se puede cambiar.">
            <input id="ruc" value={ruc} disabled className={`${claseInput()} bg-[#F5F7FA] text-[#67757F]`} />
          </Campo>
          <Campo id="sector" etiqueta="Sector" error={errores.sector}>{select('sector', sectores, 'Selecciona')}</Campo>
          <Campo id="tamano" etiqueta="Tamaño" error={errores.tamano}>{select('tamano', tamanos, 'Selecciona')}</Campo>
          <Campo id="telefono" etiqueta="Teléfono" error={errores.telefono}>
            <input id="telefono" name="telefono" value={form.telefono} onChange={cambiar} className={claseInput(errores.telefono)} />
          </Campo>
          <Campo id="distrito" etiqueta="Distrito" error={errores.distrito}>{select('distrito', distritos, 'Sin especificar')}</Campo>
          <Campo id="sitioWeb" etiqueta="Sitio web" error={errores.sitioWeb}>
            <input id="sitioWeb" name="sitioWeb" value={form.sitioWeb} onChange={cambiar} placeholder="https://" className={claseInput(errores.sitioWeb)} />
          </Campo>
          <Campo id="logoUrl" etiqueta="Logo (enlace a la imagen)" error={errores.logoUrl}>
            <input id="logoUrl" name="logoUrl" value={form.logoUrl} onChange={cambiar} placeholder="https://" className={claseInput(errores.logoUrl)} />
          </Campo>
        </div>
        <Campo id="descripcion" etiqueta="Descripción" error={errores.descripcion} ayuda={`${form.descripcion.length}/1500`}>
          <textarea id="descripcion" name="descripcion" rows={5} value={form.descripcion} onChange={cambiar} className={`${claseInput(errores.descripcion)} h-auto py-2`} />
        </Campo>
        <div className="flex justify-end gap-3 border-t border-[#DCE3EA] pt-5">
          <button type="button" onClick={() => navigate('/empresa/perfil')} className={botonSecundario}>Cancelar</button>
          <button type="submit" disabled={enviando} className={botonPrimario}>{enviando ? 'Guardando...' : 'Guardar cambios'}</button>
        </div>
      </form>
    </Pagina>
  );
}
