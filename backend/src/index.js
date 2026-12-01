import "dotenv/config"
import express from "express"
import cors from "cors"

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

app.listen(PORT, function () {
  console.log(`Servidor funcionando en http://localhost:${PORT}`)
})
