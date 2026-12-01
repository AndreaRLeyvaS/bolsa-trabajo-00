import { prisma } from "../src/prisma.js"

// Fechas relativas a hoy, para que las convocatorias sigan vigentes cuando se corra el seed
const enDias = function (dias) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  return fecha
}

// Contraseña de prueba para todos los usuarios del seed.
// HU-1: reemplazar por la contraseña cifrada cuando implemente el cifrado.
const PASSWORD_PRUEBA = "123456"

// Idempotente: solo inserta si la base está vacía
const total = await prisma.empresa.count()
if (total > 0) {
  console.log("Seed: la base ya tenía datos, no se insertó nada")
} else {
  // ---------- Empresas (HU-1) ----------
  const empresas = [
    { razonSocial : "Consultora Andes Perú S.A.C.", nombreComercial : "Consultora Andes Perú", ruc : "20548712936", tamano : "De 51 a 200 colaboradores", correo : "seleccion@andesperu.com.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Consultoría", distrito : "San Isidro", descripcion : "Consultora peruana de transformación digital con 14 años en el mercado." },
    { razonSocial : "Banco Marítimo del Sur S.A.", nombreComercial : "Banco Marítimo del Sur", ruc : "20100047218", tamano : "De 51 a 200 colaboradores", correo : "practicas@bmsur.com.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Banca y finanzas", distrito : "Miraflores", descripcion : "Banco con presencia nacional enfocado en banca digital." },
    { razonSocial : "Nexolink Telecom S.A.C.", nombreComercial : "Nexolink Telecom", ruc : "20512345671", tamano : "De 51 a 200 colaboradores", correo : "rrhh@nexolink.com.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Telecomunicaciones", distrito : "San Isidro", descripcion : "Operador de telecomunicaciones para empresas." },
    { razonSocial : "Software Vilcanota S.A.C.", nombreComercial : "Software Vilcanota", ruc : "20601234562", tamano : "De 51 a 200 colaboradores", correo : "talento@vilcanota.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Tecnología", distrito : "Miraflores", descripcion : "Fábrica de software a medida." },
    { razonSocial : "Retail Terravista S.A.", nombreComercial : "Retail Terravista", ruc : "20498765433", tamano : "De 51 a 200 colaboradores", correo : "practicas@terravista.com.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Retail", distrito : "Surco", descripcion : "Cadena de tiendas por departamento." },
    { razonSocial : "Salud Huascarán S.A.C.", nombreComercial : "Salud Huascarán", ruc : "20587654324", tamano : "De 51 a 200 colaboradores", correo : "rrhh@saludhuascaran.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Salud", distrito : "San Isidro", descripcion : "Red de clínicas privadas." },
    { razonSocial : "Minera Illariy S.A.A.", nombreComercial : "Minera Illariy", ruc : "20376543215", tamano : "De 51 a 200 colaboradores", correo : "talento@illariy.com.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Minería", distrito : "Miraflores", descripcion : "Empresa minera con operaciones en la sierra sur." },
    { razonSocial : "Consumo Pacífico S.A.", nombreComercial : "Consumo Pacífico", ruc : "20265432106", tamano : "De 51 a 200 colaboradores", correo : "practicas@consumopacifico.pe", telefono : "(01) 415 8820", password : PASSWORD_PRUEBA, sector : "Consumo masivo", distrito : "San Isidro", descripcion : "Productora de alimentos y bebidas." }
  ]
  for (const e of empresas) {
    await prisma.empresa.create({ data : e })
  }

  // ---------- Estudiante (HU-1) ----------
  await prisma.estudiante.create({
    data : {
      nombres : "Mariana Lucía",
      apellidos : "Quispe Ramírez",
      correo : "mariana.quispe@aloe.ulima.edu.pe",
      password : PASSWORD_PRUEBA,
      carrera : "Ingeniería de Sistemas",
      ciclo : 8
    }
  })

  // ---------- Convocatorias (HU-3) ----------
  const base = {
    descripcion : "Te integrarás al equipo para construir módulos internos y trabajarás con un mentor asignado desde la primera semana.",
    funciones : ["Desarrollar y mantener componentes del sistema.", "Documentar los módulos entregados.", "Participar en las reuniones del equipo."],
    perfilBuscado : ["Estudiante a partir del séptimo ciclo.", "Disponibilidad de 30 horas semanales."],
    habilidades : ["Excel", "SQL"],
    cicloMinimo : 7,
    horasSemanales : 30,
    beneficios : "Movilidad, seguro EPS y horario flexible en época de exámenes.",
    vacantes : 2
  }
  const convocatorias = [
    // id 1 a 8: las 8 vigentes del mockup 4.1
    { empresaId : 1, puesto : "Practicante de Desarrollo de Software", carreras : ["Ingeniería de Sistemas"], modalidad : "HIBRIDO", jornada : "MEDIO_TIEMPO", distrito : "San Isidro", subvencion : 1850, fechaPublicacion : enDias(-20), fechaCierre : enDias(23), estado : "PUBLICADA", habilidades : ["React", "SQL", "Git", "Pruebas unitarias"] },
    { empresaId : 2, puesto : "Practicante de Data Analytics", carreras : ["Ingeniería de Sistemas", "Ingeniería Industrial"], modalidad : "HIBRIDO", jornada : "TIEMPO_COMPLETO", distrito : "Miraflores", subvencion : 2100, fechaPublicacion : enDias(-5), fechaCierre : enDias(17), estado : "PUBLICADA" },
    { empresaId : 3, puesto : "Practicante de Soporte TI", carreras : ["Ingeniería de Sistemas"], modalidad : "HIBRIDO", jornada : "MEDIO_TIEMPO", distrito : "San Isidro", subvencion : 1450, fechaPublicacion : enDias(-15), fechaCierre : enDias(15), estado : "PUBLICADA" },
    { empresaId : 4, puesto : "Practicante de Desarrollo Backend", carreras : ["Ingeniería de Sistemas"], modalidad : "HIBRIDO", jornada : "MEDIO_TIEMPO", distrito : "Miraflores", subvencion : 1900, fechaPublicacion : enDias(-8), fechaCierre : enDias(13), estado : "PUBLICADA" },
    { empresaId : 5, puesto : "Practicante de Inteligencia de Negocios", carreras : ["Ingeniería Industrial", "Administración"], modalidad : "HIBRIDO", jornada : "MEDIO_TIEMPO", distrito : "San Isidro", subvencion : 1700, fechaPublicacion : enDias(-12), fechaCierre : enDias(11), estado : "PUBLICADA" },
    { empresaId : 6, puesto : "Practicante de Aseguramiento de Calidad", carreras : ["Ingeniería de Sistemas"], modalidad : "HIBRIDO", jornada : "MEDIO_TIEMPO", distrito : "San Isidro", subvencion : 1500, fechaPublicacion : enDias(-9), fechaCierre : enDias(9), estado : "PUBLICADA" },
    { empresaId : 7, puesto : "Practicante de Automatización de Procesos", carreras : ["Ingeniería Industrial", "Ingeniería de Sistemas"], modalidad : "HIBRIDO", jornada : "TIEMPO_COMPLETO", distrito : "Miraflores", subvencion : 2300, fechaPublicacion : enDias(-18), fechaCierre : enDias(7), estado : "PUBLICADA" },
    { empresaId : 8, puesto : "Practicante de Arquitectura de Datos", carreras : ["Ingeniería de Sistemas"], modalidad : "HIBRIDO", jornada : "MEDIO_TIEMPO", distrito : "San Isidro", subvencion : 1600, fechaPublicacion : enDias(-25), fechaCierre : enDias(5), estado : "PUBLICADA" },
    // id 9: caso límite, ya cerrada
    { empresaId : 1, puesto : "Practicante de Finanzas", carreras : ["Administración"], modalidad : "PRESENCIAL", jornada : "TIEMPO_COMPLETO", distrito : "San Isidro", subvencion : 1300, fechaPublicacion : enDias(-60), fechaCierre : enDias(-30), estado : "CERRADA" },
    // id 10: borrador, no debe aparecer en el catálogo
    { empresaId : 1, puesto : "Practicante de Marketing Digital", carreras : ["Marketing"], modalidad : "REMOTO", jornada : "MEDIO_TIEMPO", distrito : "Surco", subvencion : 1200, fechaPublicacion : enDias(0), fechaCierre : enDias(30), estado : "BORRADOR" }
  ]
  for (const c of convocatorias) {
    await prisma.convocatoria.create({
      data : { ...base, ...c }
    })
  }

  // Cada historia agrega aquí sus datos de prueba (habilidades, guardadas, postulaciones...)

  console.log("Seed: datos insertados")
}

await prisma.$disconnect()
