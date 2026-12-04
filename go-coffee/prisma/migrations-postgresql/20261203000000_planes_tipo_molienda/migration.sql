-- Agrega el tipo de molienda a los planes; los planes existentes quedan en MEDIA.
ALTER TABLE "planes" ADD COLUMN "tipoMolienda" TEXT NOT NULL DEFAULT 'MEDIA';
