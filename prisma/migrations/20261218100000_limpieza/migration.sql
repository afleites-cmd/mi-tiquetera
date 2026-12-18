-- Módulo de limpieza: rol LIMPIEZA, permiso VER_LIMPIEZA, login con DNI, stock por categoría y sede
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'LIMPIEZA';
ALTER TYPE "Permission" ADD VALUE IF NOT EXISTS 'VER_LIMPIEZA';

ALTER TABLE "User" ALTER COLUMN "email" DROP NOT NULL;
ALTER TABLE "User" ADD COLUMN "dni" TEXT;
ALTER TABLE "User" ADD COLUMN "locationId" TEXT;
CREATE UNIQUE INDEX "User_dni_key" ON "User"("dni");
ALTER TABLE "User" ADD CONSTRAINT "User_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "CleaningCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "CleaningCategory_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CleaningCategory_name_key" ON "CleaningCategory"("name");

CREATE TABLE "CleaningProduct" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT,
    "presentation" TEXT,
    "photoUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CleaningProduct_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CleaningProduct_categoryId_idx" ON "CleaningProduct"("categoryId");
ALTER TABLE "CleaningProduct" ADD CONSTRAINT "CleaningProduct_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "CleaningCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "CleaningStock" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "inventory" INTEGER NOT NULL DEFAULT 0,
    "inUse" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "CleaningStock_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CleaningStock_productId_locationId_key" ON "CleaningStock"("productId", "locationId");
ALTER TABLE "CleaningStock" ADD CONSTRAINT "CleaningStock_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CleaningProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CleaningStock" ADD CONSTRAINT "CleaningStock_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TYPE "CleaningMoveType" AS ENUM ('INGRESO', 'A_USO', 'TERMINADO', 'AJUSTE');

CREATE TABLE "CleaningMovement" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "type" "CleaningMoveType" NOT NULL,
    "quantity" INTEGER NOT NULL,
    "note" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CleaningMovement_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CleaningMovement_locationId_createdAt_idx" ON "CleaningMovement"("locationId", "createdAt");
CREATE INDEX "CleaningMovement_productId_idx" ON "CleaningMovement"("productId");
ALTER TABLE "CleaningMovement" ADD CONSTRAINT "CleaningMovement_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CleaningProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CleaningMovement" ADD CONSTRAINT "CleaningMovement_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CleaningMovement" ADD CONSTRAINT "CleaningMovement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Categorías iniciales
INSERT INTO "CleaningCategory" ("id","name","order") VALUES
  (gen_random_uuid()::text,'Lavandina',1),
  (gen_random_uuid()::text,'Perfume de piso',2),
  (gen_random_uuid()::text,'Detergente',3),
  (gen_random_uuid()::text,'Desinfectante',4),
  (gen_random_uuid()::text,'Limpiavidrios',5),
  (gen_random_uuid()::text,'Papel higiénico',6),
  (gen_random_uuid()::text,'Toallas de papel',7),
  (gen_random_uuid()::text,'Jabón de manos',8),
  (gen_random_uuid()::text,'Bolsas de residuos',9),
  (gen_random_uuid()::text,'Trapos y paños',10),
  (gen_random_uuid()::text,'Escobas, secadores y mopas',11),
  (gen_random_uuid()::text,'Guantes',12),
  (gen_random_uuid()::text,'Otros',99)
ON CONFLICT ("name") DO NOTHING;
