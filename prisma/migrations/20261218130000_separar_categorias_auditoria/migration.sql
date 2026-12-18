-- Separar "Escobas, secadores y mopas" y "Trapos y paños" en categorías más finas; auditoría de cambios
INSERT INTO "CleaningCategory" ("id","name","order") VALUES
  (gen_random_uuid()::text,'Escobas y escobillones',11),
  (gen_random_uuid()::text,'Secadores de piso',12),
  (gen_random_uuid()::text,'Mopas',13),
  (gen_random_uuid()::text,'Trapos de piso',14),
  (gen_random_uuid()::text,'Paños y rejillas',15)
ON CONFLICT ("name") DO NOTHING;

UPDATE "CleaningProduct" SET "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Escobas y escobillones')
 WHERE "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Escobas, secadores y mopas') AND (name ILIKE '%escob%' OR name ILIKE '%palo%');
UPDATE "CleaningProduct" SET "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Secadores de piso')
 WHERE "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Escobas, secadores y mopas') AND name ILIKE '%secador%';
UPDATE "CleaningProduct" SET "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Mopas')
 WHERE "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Escobas, secadores y mopas');
UPDATE "CleaningProduct" SET "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Trapos de piso')
 WHERE "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Trapos y paños') AND name ILIKE '%trapo%';
UPDATE "CleaningProduct" SET "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Paños y rejillas')
 WHERE "categoryId" = (SELECT id FROM "CleaningCategory" WHERE name='Trapos y paños');
DELETE FROM "CleaningCategory" WHERE name IN ('Escobas, secadores y mopas','Trapos y paños') AND id NOT IN (SELECT "categoryId" FROM "CleaningProduct");

-- Orden de categorías más lógico
UPDATE "CleaningCategory" SET "order" = CASE name
  WHEN 'Lavandina' THEN 1 WHEN 'Detergente' THEN 2 WHEN 'Desinfectante' THEN 3 WHEN 'Perfume de piso' THEN 4 WHEN 'Aromatizantes' THEN 5
  WHEN 'Limpieza general' THEN 6 WHEN 'Baño' THEN 7 WHEN 'Limpiavidrios' THEN 8 WHEN 'Alcohol' THEN 9 WHEN 'Jabón de manos' THEN 10
  WHEN 'Papel higiénico' THEN 20 WHEN 'Toallas de papel' THEN 21 WHEN 'Bolsas de residuos' THEN 22
  WHEN 'Esponjas' THEN 30 WHEN 'Paños y rejillas' THEN 31 WHEN 'Trapos de piso' THEN 32 WHEN 'Guantes' THEN 33
  WHEN 'Escobas y escobillones' THEN 40 WHEN 'Secadores de piso' THEN 41 WHEN 'Mopas' THEN 42
  WHEN 'Pilas' THEN 50 WHEN 'Insecticidas' THEN 51 WHEN 'Otros' THEN 99 ELSE "order" END;

-- Auditoría de cambios del módulo de limpieza
CREATE TABLE "CleaningAudit" (
    "id" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "locationId" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CleaningAudit_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CleaningAudit_createdAt_idx" ON "CleaningAudit"("createdAt");
CREATE INDEX "CleaningAudit_entity_entityId_idx" ON "CleaningAudit"("entity", "entityId");
ALTER TABLE "CleaningAudit" ADD CONSTRAINT "CleaningAudit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
