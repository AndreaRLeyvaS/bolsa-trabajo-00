import "dotenv/config"
import express from "express"
import cors from "cors"
import * as hu5 from "./services/postulaciones.service.js"

const PORT = process.env.PORT ?? 3000

const app = express()
app.use(cors())
app.use(express.json())

// Para comprobar que el servidor está prendido
app.get("/", function (req, resp) {
  resp.json({
    message : "API de la Bolsa de prácticas funcionando"
  })
})

// ============================================================
// Cada historia agrega sus rutas en su bloque.
// Las consultas a la base van en src/services/<historia>.service.js,
// NO dentro de las rutas.
// ============================================================

// ==================== HU-1 · Cuenta y acceso ====================

// ==================== HU-2 · Perfil del estudiante ====================

// ==================== HU-3 · Empresa y convocatorias ====================

// ==================== HU-4 · Catálogo de convocatorias ====================

// ==================== HU-5 · Postulaciones ====================
// Convierte a entero positivo, si no, devuelve null
const aId = function (valor){
  const numero = Number(valor)
  return Number.isInteger(numero) && numero > 0? numero: null
}
// Responde el error del servicio con su codigo
const responderErrorHU5 = function (resp, error) {
  if (error instanceof hu5.ErrorHU5) {
    return resp.status(error.status).json({ message : error.message })
  }
  console.error(error)
  return resp.status(500).json({ message : "Error interno del servidor" })
}

// ESTUDIANTES
// puede postular? y % de perfil completo
app.get("/convocatoria/:id/postulacion", async function (req,resp){
  const convocatoriaId = aId(req.params.id)
  const estudianteId = aId(req.query.estudianteId)
  if(!convocatoriaId || !estudianteId){
    return resp.status(400).json({ message : "convocatoria y estudianteId deben ser números válidos" })
  }
  try {
    resp.json(await hu5.consultarPostulacion(convocatoriaId, estudianteId))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})

// 5.1 postular
app.post("/postulaciones", async function (req, resp) {
  const estudianteId = aId(req.body?.estudianteId)
  const convocatoriaId = aId(req.body?.convocatoriaId)
  const mensaje = req.body?.mensaje
  if (!estudianteId || !convocatoriaId) {
    return resp.status(400).json({ message : "estudianteId y convocatoriaId son obligatorios" })
  }
  if (mensaje !== undefined && mensaje !== null && typeof mensaje !== "string") {
    return resp.status(400).json({ message : "El mensaje debe ser texto" })
  }
  if (typeof mensaje === "string" && mensaje.trim().length > 1000) {
    return resp.status(400).json({ message : "El mensaje no puede pasar de 1000 caracteres" })
  }
  try {
    const textoMensaje = typeof mensaje === "string" && mensaje.trim() !== "" ? mensaje.trim() : null
    const postulacion = await hu5.postular(estudianteId, convocatoriaId, textoMensaje)
    resp.status(201).json(postulacion)
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})
// 5.2 convocatoria sugeridas despues de postular
app.get("/postulaciones:id/sugeridas", async function (req, resp){
  const postulacionId = aId(req.params.id)
  const estudianteId = aId(req.query.estudianteId)
  if (!postulacionId || !estudianteId) {
    return resp.status(400).json({ message : "postulación y estudianteId deben ser números válidos" })
  }
  try {
    resp.json(await hu5.sugeridas(postulacionId, estudianteId))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})
// 5.3 mis postulaciones
app.get("/estudiantes/:id/postulaciones", async function (req, resp) {
  const estudianteId = aId(req.params.id)
  const estado = req.query.estado
  if (!estudianteId) {
    return resp.status(400).json({ message : "estudianteId debe ser un número válido" })
  }
  if (estado !== undefined && !hu5.ESTADOS.includes(estado)) {
    return resp.status(400).json({ message : `estado debe ser uno de: ${hu5.ESTADOS.join(", ")}` })
  }
  try {
    resp.json(await hu5.misPostulaciones(estudianteId, estado))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})
// 5.4 Detalle de mi postulacion
app.get("/postulaciones/:id", async function (req, resp) {
  const postulacionId = aId(req.params.id)
  const estudianteId = aId(req.query.estudianteId)
  if (!postulacionId || !estudianteId) {
    return resp.status(400).json({ message : "postulación y estudianteId deben ser números válidos" })
  }
  try {
    resp.json(await hu5.detallePostulacion(postulacionId, estudianteId))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})

// 5.4 Retirar mi postulacion
app.post("/postulaciones/:id/retirar", async function (req, resp) {
  const postulacionId = aId(req.params.id)
  const estudianteId = aId(req.body?.estudianteId)
  if (!postulacionId || !estudianteId) {
    return resp.status(400).json({ message : "postulación y estudianteId deben ser números válidos" })
  }
  try {
    resp.json(await hu5.retirar(postulacionId, estudianteId))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})
// EMPRESA
// 5.5 Bandeja de postulantes de una convocatoria
app.get("/convocatorias/:id/postulantes", async function (req, resp) {
  const convocatoriaId = aId(req.params.id)
  const empresaId = aId(req.query.empresaId)
  const { estado, ciclo, buscar } = req.query
  if (!convocatoriaId || !empresaId) {
    return resp.status(400).json({ message : "convocatoria y empresaId deben ser números válidos" })
  }
  if (estado !== undefined && !hu5.ESTADOS_EMPRESA.concat("RECIBIDA").includes(estado)) {
    return resp.status(400).json({ message : "estado debe ser RECIBIDA, EN_REVISION, ACEPTADA o DESCARTADA" })
  }
  if (ciclo !== undefined && !aId(ciclo)) {
    return resp.status(400).json({ message : "ciclo debe ser un número válido" })
  }
  try {
    resp.json(await hu5.bandeja(convocatoriaId, empresaId, {
      estado,
      ciclo : ciclo !== undefined ? aId(ciclo) : undefined,
      buscar : typeof buscar === "string" && buscar.trim() !== "" ? buscar.trim() : undefined
    }))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})

// 5.5 Cambiar estado (seleccion multiple)
app.post("/postulaciones/estado", async function (req, resp) {
  const empresaId = aId(req.body?.empresaId)
  const ids = req.body?.ids
  const estado = req.body?.estado
  if (!empresaId) {
    return resp.status(400).json({ message : "empresaId es obligatorio" })
  }
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every(aId)) {
    return resp.status(400).json({ message : "ids debe ser una lista de números" })
  }
  if (!hu5.ESTADOS_EMPRESA.includes(estado)) {
    return resp.status(400).json({ message : "estado debe ser EN_REVISION, ACEPTADA o DESCARTADA" })
  }
  try {
    const unicos = [...new Set(ids.map(aId))]
    resp.json(await hu5.cambiarEstado(unicos, empresaId, estado))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})
// 5.5 - 5.6 Cambiar estado de postulacion
app.post("/postulaciones/:id/estado", async function (req, resp) {
  const postulacionId = aId(req.params.id)
  const empresaId = aId(req.body?.empresaId)
  const estado = req.body?.estado
  if (!postulacionId || !empresaId) {
    return resp.status(400).json({ message : "postulación y empresaId deben ser números válidos" })
  }
  if (!hu5.ESTADOS_EMPRESA.includes(estado)) {
    return resp.status(400).json({ message : "estado debe ser EN_REVISION, ACEPTADA o DESCARTADA" })
  }
  try {
    const [postulacion] = await hu5.cambiarEstado([postulacionId], empresaId, estado)
    resp.json(postulacion)
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})

// 5.6 Perfil del postulante
app.get("/postulaciones/:id/perfil-postulante", async function (req, resp) {
  const postulacionId = aId(req.params.id)
  const empresaId = aId(req.query.empresaId)
  if (!postulacionId || !empresaId) {
    return resp.status(400).json({ message : "postulación y empresaId deben ser números válidos" })
  }
  try {
    resp.json(await hu5.perfilPostulante(postulacionId, empresaId))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})

// 5.6 Guardar nota interna
app.post("/postulaciones/:id/notas", async function (req, resp) {
  const postulacionId = aId(req.params.id)
  const empresaId = aId(req.body?.empresaId)
  const texto = req.body?.texto
  if (!postulacionId || !empresaId) {
    return resp.status(400).json({ message : "postulación y empresaId deben ser números válidos" })
  }
  if (typeof texto !== "string" || texto.trim() === "") {
    return resp.status(400).json({ message : "La nota no puede estar vacía" })
  }
  if (texto.trim().length > 2000) {
    return resp.status(400).json({ message : "La nota no puede pasar de 2000 caracteres" })
  }
  try {
    resp.status(201).json(await hu5.agregarNota(postulacionId, empresaId, texto.trim()))
  } catch (error) {
    responderErrorHU5(resp, error)
  }
})

app.listen(PORT, function () {
  console.log(`Servidor funcionando en http://localhost:${PORT}`)
})
