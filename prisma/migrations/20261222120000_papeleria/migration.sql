-- Área de stock (limpieza / papelería), rol Recepción y permiso VER_PAPELERIA
ALTER TYPE "Permission" ADD VALUE IF NOT EXISTS 'VER_PAPELERIA';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'RECEPCION';
CREATE TYPE "StockArea" AS ENUM ('LIMPIEZA', 'PAPELERIA');

ALTER TABLE "CleaningCategory" ADD COLUMN "area" "StockArea" NOT NULL DEFAULT 'LIMPIEZA';
DROP INDEX IF EXISTS "CleaningCategory_name_key";
CREATE UNIQUE INDEX "CleaningCategory_area_name_key" ON "CleaningCategory"("area", "name");

ALTER TABLE "CleaningOrder" ADD COLUMN "area" "StockArea" NOT NULL DEFAULT 'LIMPIEZA';
DROP INDEX IF EXISTS "CleaningOrder_month_locationId_key";
CREATE UNIQUE INDEX "CleaningOrder_area_month_locationId_key" ON "CleaningOrder"("area", "month", "locationId");

-- Categorías iniciales de papelería
INSERT INTO "CleaningCategory" ("id","area","name","order") VALUES
  (gen_random_uuid()::text,'PAPELERIA','Hojas y resmas',1),
  (gen_random_uuid()::text,'PAPELERIA','Lapiceras y lápices',2),
  (gen_random_uuid()::text,'PAPELERIA','Resaltadores y marcadores',3),
  (gen_random_uuid()::text,'PAPELERIA','Carpetas y folios',4),
  (gen_random_uuid()::text,'PAPELERIA','Cuadernos y blocks',5),
  (gen_random_uuid()::text,'PAPELERIA','Sobres y etiquetas',6),
  (gen_random_uuid()::text,'PAPELERIA','Clips, broches y abrochadoras',7),
  (gen_random_uuid()::text,'PAPELERIA','Cintas y adhesivos',8),
  (gen_random_uuid()::text,'PAPELERIA','Tóner y cartuchos',9),
  (gen_random_uuid()::text,'PAPELERIA','Sellos y tintas',10),
  (gen_random_uuid()::text,'PAPELERIA','Pilas',11),
  (gen_random_uuid()::text,'PAPELERIA','Otros',99)
ON CONFLICT ("area","name") DO NOTHING;
