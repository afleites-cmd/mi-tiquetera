-- Alta de la sede "Depósito"
INSERT INTO "Location" ("id","name")
SELECT gen_random_uuid()::text, 'Depósito'
WHERE NOT EXISTS (SELECT 1 FROM "Location" WHERE "name" IN ('Depósito', 'Deposito'));
