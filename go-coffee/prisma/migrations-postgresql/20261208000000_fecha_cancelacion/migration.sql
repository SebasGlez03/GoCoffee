-- Fecha en que el cliente canceló, para contar las cancelaciones por periodo.
ALTER TABLE "suscripciones" ADD COLUMN "fechaCancelacion" TIMESTAMP(3);
