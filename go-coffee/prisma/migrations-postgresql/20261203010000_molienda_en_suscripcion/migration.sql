-- La molienda deja de ser una propiedad fija del plan y pasa a la suscripción.
ALTER TABLE "suscripciones" ADD COLUMN "tipoMolienda" TEXT NOT NULL DEFAULT 'MEDIA';

-- Conserva como preferencia inicial la molienda que tuviera el plan del cliente.
UPDATE "suscripciones" AS s
SET "tipoMolienda" = p."tipoMolienda"
FROM "planes" AS p
WHERE p."id" = s."planId";

ALTER TABLE "planes" DROP COLUMN "tipoMolienda";
