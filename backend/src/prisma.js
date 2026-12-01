import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./generated/prisma/index.js"

// Una sola instancia del cliente, que usan todos los servicios
const adapter = new PrismaPg({
  connectionString : process.env.DATABASE_URL
})
export const prisma = new PrismaClient({ adapter })
