-- AlterTable
ALTER TABLE "Postulacion" ADD COLUMN     "fechaActualizacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "fechaResultado" TIMESTAMP(3),
ADD COLUMN     "fechaRevision" TIMESTAMP(3);
