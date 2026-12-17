-- CreateEnum
CREATE TYPE "Rubro" AS ENUM ('OBRA', 'TECHOS', 'CLIMATIZACION', 'ELECTRICIDAD', 'PLOMERIA', 'PINTURA', 'CERRAJERIA', 'INSUMOS', 'OTRO');

-- AlterTable
ALTER TABLE "Ticket" ADD COLUMN "rubro" "Rubro" NOT NULL DEFAULT 'OTRO',
ADD COLUMN "estimatedEndDate" DATE,
ADD COLUMN "completedAt" TIMESTAMP(3);

-- Sedes reales (si no existen)
INSERT INTO "Location" ("id","name")
SELECT gen_random_uuid()::text, n FROM unnest(ARRAY['San Miguel','Rivadavia','Travi','Lazaristas','CET','Ameghino']) AS n
WHERE NOT EXISTS (SELECT 1 FROM "Location" l WHERE l."name" = n);
