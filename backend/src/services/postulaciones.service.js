import { prisma } from "../prisma.js"

// ============================================================
// HU-5 · Postulaciones
// Consultas a la base de la historia 5. Las rutas están en index.js.
// ============================================================

export const ESTADOS = ["RECIBIDA", "EN_REVISION", "ACEPTADA", "DESCARTADA", "RETIRADA"]

// Estados a los que la empresa puede mover una postulación
export const ESTADOS_EMPRESA = ["EN_REVISION", "ACEPTADA", "DESCARTADA"]

// Error con código HTTP, para que la ruta sepa qué responder
export class ErrorHU5 extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// ---------- Funciones de apoyo ----------

const estaVigente = function (convocatoria) {
  return convocatoria.estado === "PUBLICADA" && convocatoria.fechaCierre >= new Date()
}

// El estudiante puede retirarse si aún no hay resultado y la convocatoria sigue vigente
const puedeRetirar = function (postulacion) {
  const sinResultado = postulacion.estado === "RECIBIDA" || postulacion.estado === "EN_REVISION"
  return sinResultado && estaVigente(postulacion.convocatoria)
}

// Porcentaje simple de perfil completo (5.1). Ajustar cuando HU-2 defina el suyo.
const calcularCompletitud = function (estudiante) {
  let porcentaje = 40                               // datos de registro
  const faltan = []
  if (estudiante.habilidades.length > 0) porcentaje += 30
  else faltan.push("habilidades")
  if (estudiante.experiencias.length > 0) porcentaje += 30
  else faltan.push("experiencia")
  return { porcentaje, faltan }
}

const contarPorEstado = function (filas) {
  const conteos = { total : 0 }
  for (const estado of ESTADOS) conteos[estado] = 0
  for (const fila of filas) {
    conteos[fila.estado] = fila._count._all
    conteos.total += fila._count._all
  }
  return conteos
}

const buscarEstudiante = async function (estudianteId) {
  const estudiante = await prisma.estudiante.findUnique({
    where : { id : estudianteId },
    include : { habilidades : true, experiencias : true }
  })
  if (!estudiante) throw new ErrorHU5(404, "Estudiante no encontrado")
  return estudiante
}

// La convocatoria debe existir y ser de la empresa; si no, 404 (no se revela que existe)
const buscarConvocatoriaDeEmpresa = async function (convocatoriaId, empresaId) {
  const convocatoria = await prisma.convocatoria.findUnique({ where : { id : convocatoriaId } })
  if (!convocatoria || convocatoria.empresaId !== empresaId) {
    throw new ErrorHU5(404, "Convocatoria no encontrada")
  }
  return convocatoria
}

const buscarPostulacionDeEmpresa = async function (postulacionId, empresaId) {
  const postulacion = await prisma.postulacion.findUnique({
    where : { id : postulacionId },
    include : { convocatoria : true }
  })
  if (!postulacion || postulacion.convocatoria.empresaId !== empresaId) {
    throw new ErrorHU5(404, "Postulación no encontrada")
  }
  return postulacion
}

// Fechas que se guardan al cambiar de estado (para la línea de tiempo de 5.4)
const fechasPorEstado = function (postulacion, nuevoEstado) {
  const ahora = new Date()
  if (nuevoEstado === "EN_REVISION") {
    return { fechaRevision : postulacion.fechaRevision ?? ahora, fechaResultado : null }
  }
  return { fechaRevision : postulacion.fechaRevision ?? ahora, fechaResultado : ahora }
}


// ESTUDIANTE


// 4.2 / 5.1 · Antes de abrir el modal: puede postular? perfil completo?
export const consultarPostulacion = async function (convocatoriaId, estudianteId) {
  const estudiante = await buscarEstudiante(estudianteId)
  const convocatoria = await prisma.convocatoria.findUnique({ where : { id : convocatoriaId } })
  if (!convocatoria || convocatoria.estado === "BORRADOR") {
    throw new ErrorHU5(404, "Convocatoria no encontrada")
  }
  const previa = await prisma.postulacion.findUnique({
    where : { estudianteId_convocatoriaId : { estudianteId, convocatoriaId } }
  })
  const vigente = estaVigente(convocatoria)
  return {
    puedePostular : vigente && !previa,
    vigente,
    yaPostulo : Boolean(previa),
    postulacionId : previa?.id ?? null,
    estadoPostulacion : previa?.estado ?? null,
    completitud : calcularCompletitud(estudiante)
  }
}

// 5.1 · Enviar la postulación
export const postular = async function (estudianteId, convocatoriaId, mensaje) {
  await buscarEstudiante(estudianteId)
  const convocatoria = await prisma.convocatoria.findUnique({ where : { id : convocatoriaId } })
  if (!convocatoria || convocatoria.estado === "BORRADOR") {
    throw new ErrorHU5(404, "Convocatoria no encontrada")
  }
  if (!estaVigente(convocatoria)) {
    throw new ErrorHU5(409, "La convocatoria ya está cerrada")
  }
  const previa = await prisma.postulacion.findUnique({
    where : { estudianteId_convocatoriaId : { estudianteId, convocatoriaId } }
  })
  if (previa) {
    // También cubre a quien se retiró: no puede volver a postular
    throw new ErrorHU5(409, "Ya postulaste a esta convocatoria")
  }
  return prisma.postulacion.create({
    data : { estudianteId, convocatoriaId, mensaje }
  })
}

// 5.2 · Otras convocatorias de su carrera (vigentes y a las que aún no postuló)
export const sugeridas = async function (postulacionId, estudianteId, cantidad = 3) {
  const postulacion = await prisma.postulacion.findUnique({ where : { id : postulacionId } })
  if (!postulacion || postulacion.estudianteId !== estudianteId) {
    throw new ErrorHU5(404, "Postulación no encontrada")
  }
  const estudiante = await buscarEstudiante(estudianteId)
  return prisma.convocatoria.findMany({
    where : {
      estado : "PUBLICADA",
      fechaCierre : { gte : new Date() },
      carreras : { has : estudiante.carrera },
      postulaciones : { none : { estudianteId } }
    },
    orderBy : { fechaCierre : "asc" },
    take : cantidad,
    include : { empresa : { select : { id : true, nombreComercial : true, distrito : true } } }
  })
}

// 5.3 · Mis postulaciones (filtro opcional por estado)
export const misPostulaciones = async function (estudianteId, estado) {
  const estudiante = await buscarEstudiante(estudianteId)

  const filas = await prisma.postulacion.groupBy({
    by : ["estado"],
    where : { estudianteId },
    _count : { _all : true }
  })
  const conteos = contarPorEstado(filas)

  const postulaciones = await prisma.postulacion.findMany({
    where : { estudianteId, ...(estado ? { estado } : {}) },
    orderBy : { fechaActualizacion : "desc" },
    include : {
      convocatoria : {
        include : { empresa : { select : { id : true, nombreComercial : true, sector : true, distrito : true } } }
      }
    }
  })

  const ultima = await prisma.postulacion.aggregate({
    where : { estudianteId },
    _max : { fechaActualizacion : true }
  })

  // Para el estado vacío: "Hay 38 convocatorias vigentes para Ingeniería de Sistemas"
  let vigentesDeMiCarrera = null
  if (conteos.total === 0) {
    vigentesDeMiCarrera = await prisma.convocatoria.count({
      where : { estado : "PUBLICADA", fechaCierre : { gte : new Date() }, carreras : { has : estudiante.carrera } }
    })
  }

  return {
    conteos,
    ultimaActualizacion : ultima._max.fechaActualizacion,
    carrera : estudiante.carrera,
    vigentesDeMiCarrera,
    postulaciones : postulaciones.map(function (p) {
      return {
        id : p.id,
        estado : p.estado,
        fecha : p.fecha,
        fechaRevision : p.fechaRevision,
        fechaResultado : p.fechaResultado,
        fechaActualizacion : p.fechaActualizacion,
        puedeRetirar : puedeRetirar(p),
        convocatoria : {
          id : p.convocatoria.id,
          puesto : p.convocatoria.puesto,
          modalidad : p.convocatoria.modalidad,
          jornada : p.convocatoria.jornada,
          distrito : p.convocatoria.distrito,
          subvencion : p.convocatoria.subvencion,
          fechaCierre : p.convocatoria.fechaCierre,
          empresa : p.convocatoria.empresa
        }
      }
    })
  }
}

// 5.4 · Detalle de una postulación del estudiante
export const detallePostulacion = async function (postulacionId, estudianteId) {
  const postulacion = await prisma.postulacion.findUnique({
    where : { id : postulacionId },
    include : {
      convocatoria : { include : { empresa : { select : { id : true, nombreComercial : true, sector : true, distrito : true } } } },
      estudiante : { include : { habilidades : true, experiencias : true } }
    }
  })
  if (!postulacion || postulacion.estudianteId !== estudianteId) {
    throw new ErrorHU5(404, "Postulación no encontrada")
  }

  // Línea de tiempo: Recibida → En revisión → Resultado
  const lineaDeTiempo = [
    { paso : "RECIBIDA", fecha : postulacion.fecha, completado : true },
    { paso : "EN_REVISION", fecha : postulacion.fechaRevision, completado : postulacion.fechaRevision !== null },
    {
      paso : "RESULTADO",
      estado : ["ACEPTADA", "DESCARTADA", "RETIRADA"].includes(postulacion.estado) ? postulacion.estado : null,
      fecha : postulacion.fechaResultado,
      completado : postulacion.fechaResultado !== null
    }
  ]

  const c = postulacion.convocatoria
  return {
    id : postulacion.id,
    estado : postulacion.estado,
    mensaje : postulacion.mensaje,
    fecha : postulacion.fecha,
    lineaDeTiempo,
    puedeRetirar : puedeRetirar(postulacion),
    convocatoria : {
      id : c.id,
      puesto : c.puesto,
      subvencion : c.subvencion,
      modalidad : c.modalidad,
      jornada : c.jornada,
      fechaCierre : c.fechaCierre,
      empresa : c.empresa
    },
    perfilEnviado : {
      carrera : postulacion.estudiante.carrera,
      ciclo : postulacion.estudiante.ciclo,
      habilidades : postulacion.estudiante.habilidades.length,
      experiencias : postulacion.estudiante.experiencias.length
    }
  }
}

// 5.4 · Retirar la postulación
export const retirar = async function (postulacionId, estudianteId) {
  const postulacion = await prisma.postulacion.findUnique({
    where : { id : postulacionId },
    include : { convocatoria : true }
  })
  if (!postulacion || postulacion.estudianteId !== estudianteId) {
    throw new ErrorHU5(404, "Postulación no encontrada")
  }
  if (postulacion.estado === "RETIRADA") {
    throw new ErrorHU5(409, "La postulación ya fue retirada")
  }
  if (!puedeRetirar(postulacion)) {
    throw new ErrorHU5(409, "Solo puedes retirarte mientras la convocatoria esté vigente y no haya resultado")
  }
  return prisma.postulacion.update({
    where : { id : postulacionId },
    data : { estado : "RETIRADA", fechaResultado : new Date() }
  })
}


// EMPRESA


// 5.5 · Bandeja de postulantes de una convocatoria
// Las retiradas no aparecen en la bandeja.
export const bandeja = async function (convocatoriaId, empresaId, filtros) {
  const convocatoria = await buscarConvocatoriaDeEmpresa(convocatoriaId, empresaId)
  const base = { convocatoriaId, estado : { not : "RETIRADA" } }

  const filas = await prisma.postulacion.groupBy({
    by : ["estado"],
    where : base,
    _count : { _all : true }
  })
  const conteos = contarPorEstado(filas)
  delete conteos.RETIRADA

  const where = { ...base }
  if (filtros.estado) where.estado = filtros.estado
  const condicionesEstudiante = {}
  if (filtros.ciclo) condicionesEstudiante.ciclo = filtros.ciclo
  if (filtros.buscar) {
    condicionesEstudiante.OR = [
      { nombres : { contains : filtros.buscar, mode : "insensitive" } },
      { apellidos : { contains : filtros.buscar, mode : "insensitive" } }
    ]
  }
  if (Object.keys(condicionesEstudiante).length > 0) where.estudiante = condicionesEstudiante

  const postulaciones = await prisma.postulacion.findMany({
    where,
    orderBy : { fecha : "desc" },
    include : { estudiante : { select : { id : true, nombres : true, apellidos : true, carrera : true, ciclo : true } } }
  })

  return {
    convocatoria : {
      id : convocatoria.id,
      puesto : convocatoria.puesto,
      estado : convocatoria.estado,
      fechaPublicacion : convocatoria.fechaPublicacion,
      fechaCierre : convocatoria.fechaCierre,
      vacantes : convocatoria.vacantes,
      carreras : convocatoria.carreras
    },
    conteos,
    mostrados : postulaciones.length,
    postulantes : postulaciones.map(function (p) {
      return {
        postulacionId : p.id,
        estado : p.estado,
        fecha : p.fecha,
        estudiante : p.estudiante
      }
    })
  }
}

// 5.5 / 5.6 · Cambiar el estado de una o varias postulaciones
export const cambiarEstado = async function (ids, empresaId, nuevoEstado) {
  const postulaciones = await prisma.postulacion.findMany({
    where : { id : { in : ids } },
    include : { convocatoria : true }
  })
  // Todas deben existir y ser de la empresa
  const ajenas = postulaciones.filter(function (p) { return p.convocatoria.empresaId !== empresaId })
  if (postulaciones.length !== ids.length || ajenas.length > 0) {
    throw new ErrorHU5(404, "Alguna postulación no existe o no es de tu empresa")
  }
  const retiradas = postulaciones.filter(function (p) { return p.estado === "RETIRADA" })
  if (retiradas.length > 0) {
    throw new ErrorHU5(409, "No se puede cambiar el estado de una postulación retirada")
  }

  // Todo o nada: si una falla, no se cambia ninguna
  return prisma.$transaction(postulaciones.map(function (p) {
    return prisma.postulacion.update({
      where : { id : p.id },
      data : { estado : nuevoEstado, ...fechasPorEstado(p, nuevoEstado) },
      select : { id : true, estado : true, fechaRevision : true, fechaResultado : true }
    })
  }))
}

// 5.6 · Perfil del postulante, con notas y navegación anterior / siguiente
export const perfilPostulante = async function (postulacionId, empresaId) {
  const postulacion = await buscarPostulacionDeEmpresa(postulacionId, empresaId)
  if (postulacion.estado === "RETIRADA") {
    throw new ErrorHU5(404, "El postulante se retiró de esta convocatoria")
  }

  const completa = await prisma.postulacion.findUnique({
    where : { id : postulacionId },
    include : {
      estudiante : {
        select : {
          id : true, nombres : true, apellidos : true, correo : true, carrera : true, ciclo : true,
          habilidades : { select : { id : true, nombre : true, nivel : true } },
          experiencias : { orderBy : { fechaInicio : "desc" } }
        }
      },
      notas : { orderBy : { fecha : "desc" } }
    }
  })

  // Mismo orden que la bandeja: por fecha, de la más nueva a la más antigua
  const orden = await prisma.postulacion.findMany({
    where : { convocatoriaId : postulacion.convocatoriaId, estado : { not : "RETIRADA" } },
    orderBy : { fecha : "desc" },
    select : { id : true }
  })
  const posicion = orden.findIndex(function (p) { return p.id === postulacionId })

  return {
    id : completa.id,
    estado : completa.estado,
    fecha : completa.fecha,
    mensaje : completa.mensaje,
    estudiante : completa.estudiante,
    completitud : calcularCompletitud(completa.estudiante),
    notas : completa.notas,
    navegacion : {
      posicion : posicion + 1,
      total : orden.length,
      anteriorId : posicion > 0 ? orden[posicion - 1].id : null,
      siguienteId : posicion < orden.length - 1 ? orden[posicion + 1].id : null
    }
  }
}

// 5.6 · Guardar nota interna (solo la ve la empresa)
export const agregarNota = async function (postulacionId, empresaId, texto) {
  await buscarPostulacionDeEmpresa(postulacionId, empresaId)
  return prisma.notaInterna.create({
    data : { postulacionId, texto }
  })
}