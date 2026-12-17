-- Carga inicial desde la planilla 'Refacciones por sede' (diciembre 2026).
-- Idempotente: cada fila tiene un id fijo; si ya existe, no se vuelve a insertar.
-- Usuario autor: el primer administrador activo (por si cambiaron los usuarios demo).
DO $$
DECLARE autor TEXT;
BEGIN
  SELECT "id" INTO autor FROM "User" WHERE 'ADMINISTRAR_USUARIOS' = ANY("permissions") AND "active" ORDER BY "createdAt" LIMIT 1;
  IF autor IS NULL THEN SELECT "id" INTO autor FROM "User" ORDER BY "createdAt" LIMIT 1; END IF;
  IF autor IS NULL THEN RAISE NOTICE 'Sin usuarios: se omite la carga inicial'; RETURN; END IF;

  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '37a84196-c78b-5167-a243-56c825d9b52d', l."id", '-', '-', 'Baño adaptado', 'AUTORIZADO', 'VERDE', 'OBRA', NULL, '2026-12-01 12:00:00-03', autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'San Miguel' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '37a84196-c78b-5167-a243-56c825d9b52d');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '37a84196-c78b-5167-a243-56c825d9b52d', NULL, 'AUTORIZADO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '37a84196-c78b-5167-a243-56c825d9b52d') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '37a84196-c78b-5167-a243-56c825d9b52d');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT 'ac9b5c17-c5c0-5b46-8730-84ef94433891', '37a84196-c78b-5167-a243-56c825d9b52d', 'Marcelo (MN3 Construcciones)', 0.00, 'Monto no informado en la planilla', '', true, true, 'APROBADO', autor, autor, now()
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '37a84196-c78b-5167-a243-56c825d9b52d') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = 'ac9b5c17-c5c0-5b46-8730-84ef94433891');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT 'e67c9b02-5e69-59c0-97b1-5be07fd64c11', l."id", '-', '-', 'Filtraciones en techos y canaletas', 'AUTORIZADO', 'VERDE', 'TECHOS', NULL, '2026-12-01 12:00:00-03', autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Rivadavia' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'e67c9b02-5e69-59c0-97b1-5be07fd64c11');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, 'e67c9b02-5e69-59c0-97b1-5be07fd64c11', NULL, 'AUTORIZADO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'e67c9b02-5e69-59c0-97b1-5be07fd64c11') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = 'e67c9b02-5e69-59c0-97b1-5be07fd64c11');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT '3692f055-436c-55ce-81a0-ff67110b0b36', 'e67c9b02-5e69-59c0-97b1-5be07fd64c11', 'Esteban techista', 0.00, 'Monto no informado en la planilla', '', true, true, 'APROBADO', autor, autor, now()
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'e67c9b02-5e69-59c0-97b1-5be07fd64c11') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = '3692f055-436c-55ce-81a0-ff67110b0b36');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '7b57b148-4e72-5e76-9b7a-5f81e58f39cb', l."id", '-', '-', 'reparacion de aire recepcion', 'AUTORIZADO', 'VERDE', 'CLIMATIZACION', NULL, '2026-12-16 12:00:00-03', autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Rivadavia' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '7b57b148-4e72-5e76-9b7a-5f81e58f39cb');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '7b57b148-4e72-5e76-9b7a-5f81e58f39cb', NULL, 'AUTORIZADO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '7b57b148-4e72-5e76-9b7a-5f81e58f39cb') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '7b57b148-4e72-5e76-9b7a-5f81e58f39cb');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT 'a1e6a61b-f34c-5f44-af58-2f2b018a3217', '7b57b148-4e72-5e76-9b7a-5f81e58f39cb', 'Marcelo Umaño', 180000.00, NULL, '', true, true, 'PENDIENTE', autor, NULL, NULL
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '7b57b148-4e72-5e76-9b7a-5f81e58f39cb') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = 'a1e6a61b-f34c-5f44-af58-2f2b018a3217');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT '4b01df68-f614-5f35-84fa-0d8d47c9240c', '7b57b148-4e72-5e76-9b7a-5f81e58f39cb', 'Marcelo (MN3 Construcciones)', 140000.00, NULL, '', true, true, 'APROBADO', autor, autor, now()
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '7b57b148-4e72-5e76-9b7a-5f81e58f39cb') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = '4b01df68-f614-5f35-84fa-0d8d47c9240c');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '8ff0fb4f-0217-5b97-8657-ed2d5b39483e', l."id", '-', '-', 'reparacion de aire consultorio 11', 'AUTORIZADO', 'VERDE', 'CLIMATIZACION', '2026-12-19', NULL, autor, '2026-12-16 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Rivadavia' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '8ff0fb4f-0217-5b97-8657-ed2d5b39483e');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '8ff0fb4f-0217-5b97-8657-ed2d5b39483e', NULL, 'AUTORIZADO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '8ff0fb4f-0217-5b97-8657-ed2d5b39483e') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '8ff0fb4f-0217-5b97-8657-ed2d5b39483e');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT 'ab7738fd-5a9c-5b03-934e-228e0f30d835', '8ff0fb4f-0217-5b97-8657-ed2d5b39483e', 'Marcelo (MN3 Construcciones)', 0.00, 'Monto no informado en la planilla', '', true, true, 'APROBADO', autor, autor, now()
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '8ff0fb4f-0217-5b97-8657-ed2d5b39483e') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = 'ab7738fd-5a9c-5b03-934e-228e0f30d835');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT 'a9246030-98f6-538f-9f61-331ab8b2654d', l."id", '-', '-', 'pilas detectores de humo', 'EN_PRESUPUESTACION', 'VERDE', 'INSUMOS', NULL, NULL, autor, '2026-12-16 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Rivadavia' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'a9246030-98f6-538f-9f61-331ab8b2654d');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, 'a9246030-98f6-538f-9f61-331ab8b2654d', NULL, 'EN_PRESUPUESTACION', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'a9246030-98f6-538f-9f61-331ab8b2654d') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = 'a9246030-98f6-538f-9f61-331ab8b2654d');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT '2bd725be-9a89-53c5-b304-de9204719974', 'a9246030-98f6-538f-9f61-331ab8b2654d', 'mercado libre con cargador + 2 pilas EBL)', 38250.00, NULL, '', true, true, 'PENDIENTE', autor, NULL, NULL
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'a9246030-98f6-538f-9f61-331ab8b2654d') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = '2bd725be-9a89-53c5-b304-de9204719974');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '419c11c0-cfe5-5b76-b3ea-41735f4fce2b', l."id", '-', '-', 'Pared divisoria de legajos en recepción', 'AUTORIZADO', 'VERDE', 'OBRA', NULL, '2026-12-01 12:00:00-03', autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Travi' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '419c11c0-cfe5-5b76-b3ea-41735f4fce2b');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '419c11c0-cfe5-5b76-b3ea-41735f4fce2b', NULL, 'AUTORIZADO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '419c11c0-cfe5-5b76-b3ea-41735f4fce2b') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '419c11c0-cfe5-5b76-b3ea-41735f4fce2b');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT 'acef4d29-50f2-5401-b65a-1208c30d2022', '419c11c0-cfe5-5b76-b3ea-41735f4fce2b', 'Marcelo (MN3 Construcciones)', 0.00, 'Monto no informado en la planilla', '', true, true, 'APROBADO', autor, autor, now()
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '419c11c0-cfe5-5b76-b3ea-41735f4fce2b') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = 'acef4d29-50f2-5401-b65a-1208c30d2022');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '8384d97d-d0bb-5c05-af1d-566dac4a5082', l."id", '-', '-', 'pilas detectores de humo', 'EN_PRESUPUESTACION', 'VERDE', 'INSUMOS', NULL, NULL, autor, '2026-12-16 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Travi' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '8384d97d-d0bb-5c05-af1d-566dac4a5082');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '8384d97d-d0bb-5c05-af1d-566dac4a5082', NULL, 'EN_PRESUPUESTACION', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '8384d97d-d0bb-5c05-af1d-566dac4a5082') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '8384d97d-d0bb-5c05-af1d-566dac4a5082');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT '6143a273-a47c-52e6-a90f-33cbd8d033e2', '8384d97d-d0bb-5c05-af1d-566dac4a5082', 'mercado libre con cargador + 2 pilas EBL)', 0.00, 'Monto no informado en la planilla', '', true, true, 'PENDIENTE', autor, NULL, NULL
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '8384d97d-d0bb-5c05-af1d-566dac4a5082') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = '6143a273-a47c-52e6-a90f-33cbd8d033e2');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '69c664cd-8d23-5251-9c9f-352f917d0ecc', l."id", '-', '-', 'Puerta del baño, escalera exterior y barandas, cartel institucional', 'AUTORIZADO', 'VERDE', 'OBRA', '2026-12-18', NULL, autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Lazaristas' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '69c664cd-8d23-5251-9c9f-352f917d0ecc');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '69c664cd-8d23-5251-9c9f-352f917d0ecc', NULL, 'AUTORIZADO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '69c664cd-8d23-5251-9c9f-352f917d0ecc') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '69c664cd-8d23-5251-9c9f-352f917d0ecc');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT 'd991fd31-1069-53ac-a864-c6bbe08587ba', '69c664cd-8d23-5251-9c9f-352f917d0ecc', 'Marcelo (MN3 Construcciones)', 0.00, 'Monto no informado en la planilla', '', true, true, 'APROBADO', autor, autor, now()
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '69c664cd-8d23-5251-9c9f-352f917d0ecc') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = 'd991fd31-1069-53ac-a864-c6bbe08587ba');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT 'bae5f215-c90e-5fd8-882c-20e4c20cf2fb', l."id", '-', '-', 'pilas detectores de humo', 'EN_PRESUPUESTACION', 'VERDE', 'INSUMOS', NULL, NULL, autor, '2026-12-16 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'Lazaristas' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'bae5f215-c90e-5fd8-882c-20e4c20cf2fb');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, 'bae5f215-c90e-5fd8-882c-20e4c20cf2fb', NULL, 'EN_PRESUPUESTACION', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'bae5f215-c90e-5fd8-882c-20e4c20cf2fb') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = 'bae5f215-c90e-5fd8-882c-20e4c20cf2fb');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT '56771dff-7685-5480-8a00-1610b13fa629', 'bae5f215-c90e-5fd8-882c-20e4c20cf2fb', 'mercado libre con cargador + 2 pilas EBL)', 0.00, 'Monto no informado en la planilla', '', true, true, 'PENDIENTE', autor, NULL, NULL
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'bae5f215-c90e-5fd8-882c-20e4c20cf2fb') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = '56771dff-7685-5480-8a00-1610b13fa629');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT 'f6b76cf3-8146-5b48-ada6-e397e6b76a4e', l."id", '-', '-', 'Techo del gimnasio y canaletas', 'AUTORIZADO', 'VERDE', 'TECHOS', NULL, '2026-12-01 12:00:00-03', autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'CET' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'f6b76cf3-8146-5b48-ada6-e397e6b76a4e');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, 'f6b76cf3-8146-5b48-ada6-e397e6b76a4e', NULL, 'AUTORIZADO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'f6b76cf3-8146-5b48-ada6-e397e6b76a4e') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = 'f6b76cf3-8146-5b48-ada6-e397e6b76a4e');
  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT '431b5a1f-69f1-5fd1-a5b1-aaae8219a2fb', 'f6b76cf3-8146-5b48-ada6-e397e6b76a4e', 'Esteban techista', 0.00, 'Monto no informado en la planilla', '', true, true, 'APROBADO', autor, autor, now()
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = 'f6b76cf3-8146-5b48-ada6-e397e6b76a4e') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = '431b5a1f-69f1-5fd1-a5b1-aaae8219a2fb');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '498af0ce-b078-5de0-8c89-a3dfa336d4ea', l."id", '-', '-', 'Placas Consultorio 5', 'NUEVO', 'VERDE', 'OBRA', '2027-02-01', NULL, autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'CET' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '498af0ce-b078-5de0-8c89-a3dfa336d4ea');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '498af0ce-b078-5de0-8c89-a3dfa336d4ea', NULL, 'NUEVO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '498af0ce-b078-5de0-8c89-a3dfa336d4ea') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '498af0ce-b078-5de0-8c89-a3dfa336d4ea');
  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '0d5fe676-9c98-572e-ab95-70987f8ce0b5', l."id", '-', '-', 'Bajada de tensión', 'NUEVO', 'VERDE', 'ELECTRICIDAD', NULL, NULL, autor, '2026-12-01 12:00:00-03', now()
  FROM "Location" l WHERE l."name" = 'CET' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '0d5fe676-9c98-572e-ab95-70987f8ce0b5');
  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '0d5fe676-9c98-572e-ab95-70987f8ce0b5', NULL, 'NUEVO', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '0d5fe676-9c98-572e-ab95-70987f8ce0b5') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '0d5fe676-9c98-572e-ab95-70987f8ce0b5');

  -- Sedes de prueba: se quitan si no tienen tickets
  DELETE FROM "Location" WHERE "name" IN ('Sede Central','Sucursal Norte','Sucursal Sur') AND NOT EXISTS (SELECT 1 FROM "Ticket" t WHERE t."locationId" = "Location"."id");
END $$;
