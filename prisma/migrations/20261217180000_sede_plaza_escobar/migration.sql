-- Alta de la sede Plaza Escobar; baja de la sede de prueba "Sucursal Norte" (y sus tickets de prueba)
INSERT INTO "Location" ("id","name")
SELECT gen_random_uuid()::text, 'Plaza Escobar'
WHERE NOT EXISTS (SELECT 1 FROM "Location" WHERE "name" = 'Plaza Escobar');

DELETE FROM "Ticket" WHERE "locationId" IN (SELECT "id" FROM "Location" WHERE "name" IN ('Sucursal Norte', 'Zona Norte'));
DELETE FROM "Location" WHERE "name" IN ('Sucursal Norte', 'Zona Norte');
