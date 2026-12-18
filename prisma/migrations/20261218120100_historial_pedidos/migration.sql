-- Historial de pedidos de limpieza (jun–nov 2026) importado de la planilla de María.
-- Quedan ENTREGADOS sin ingresar stock (stockApplied=true) porque son compras ya consumidas.
DO $$
DECLARE admin_id TEXT; loc_id TEXT; ord_id TEXT;
BEGIN
  SELECT "id" INTO admin_id FROM "User" WHERE "role" = 'ADMINISTRADOR' ORDER BY "createdAt" LIMIT 1;
  IF admin_id IS NULL THEN SELECT "id" INTO admin_id FROM "User" ORDER BY "createdAt" LIMIT 1; END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'CET';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('ea5baa51-e915-5d00-837f-587442cdbb31','2026-06',loc_id,'ENTREGADO',admin_id,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','2026-06-15 12:00:00-03',true,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d68b91a1-2b44-572f-8bb7-111fab50f236','ea5baa51-e915-5d00-837f-587442cdbb31','178db496-4329-5849-99a3-2d180cd968d5',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('8985ab01-5aa1-541c-a163-08a385d71f82','ea5baa51-e915-5d00-837f-587442cdbb31','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('df148c2c-049c-5b43-9950-16c608ec5a56','ea5baa51-e915-5d00-837f-587442cdbb31','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1b367073-288f-554a-8651-b89632df7097','ea5baa51-e915-5d00-837f-587442cdbb31','0977bbc1-55c4-507a-94ce-22023db87af4',10) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('431620bc-3cc8-5e27-9288-1fe4e3cfa7b0','ea5baa51-e915-5d00-837f-587442cdbb31','af2d3ca8-f8be-56cd-ac53-e8458acc26be',35) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f798120d-c85f-5d88-9777-6b48b6e9ca0c','ea5baa51-e915-5d00-837f-587442cdbb31','81f5aca0-7980-5bf3-9fee-b8c0a98c121a',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('bcbb1816-23db-503d-b70a-9c9d50ab80ee','ea5baa51-e915-5d00-837f-587442cdbb31','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('ecfc5b10-3e11-56d2-8be7-8d8017fae528','ea5baa51-e915-5d00-837f-587442cdbb31','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('687e7752-18ac-5d23-8d06-d5fd2426097b','ea5baa51-e915-5d00-837f-587442cdbb31','7081ec17-9852-58b9-934f-690a9c3f54a4',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c3a62850-aa68-5fd9-9be0-9f6e3cb8b30d','ea5baa51-e915-5d00-837f-587442cdbb31','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1ba85c9c-2d05-5a38-9f22-883c6f7dc12f','ea5baa51-e915-5d00-837f-587442cdbb31','49687bda-7cc0-5c9f-8061-462b4671b2c3',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e93a6156-cfb9-5f59-aef6-54386d634a79','ea5baa51-e915-5d00-837f-587442cdbb31','815e22cf-c683-578a-889f-90e49197233b',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4493d5d5-f4f2-553a-9eff-4d4842f9908f','ea5baa51-e915-5d00-837f-587442cdbb31','437b951c-d38d-5cc8-9545-f693f3de3c3f',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5e7e5c9d-a05d-5e8a-8ad0-042a5283fa62','ea5baa51-e915-5d00-837f-587442cdbb31','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4d6e4610-3dad-54a3-9057-c610b094e040','ea5baa51-e915-5d00-837f-587442cdbb31','192f620b-5d55-5c2d-9f51-f8aee13aa702',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('232f297b-89c2-5a05-832c-d06415669ca3','ea5baa51-e915-5d00-837f-587442cdbb31','22a3c04c-cc07-55fb-a755-e65f1d009c6c',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('efe12f87-fddd-57c8-8cfc-6cf32cefe3d2','ea5baa51-e915-5d00-837f-587442cdbb31','8b91e354-735e-5652-89ef-741d6253c6b3',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('ee99ce08-78f6-5292-b2dd-2ae2c4454a30','ea5baa51-e915-5d00-837f-587442cdbb31','bd6d4f7b-79d7-58f4-abd3-3861159140b9',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('35b10d68-521a-545f-af43-136b7f873f72','ea5baa51-e915-5d00-837f-587442cdbb31','1c4d1aa7-eb98-5ed1-a6a8-a6afbfc40665',5) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Lazaristas';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('178a0798-9967-5dd4-8b64-9bcd28a72760','2026-06',loc_id,'ENTREGADO',admin_id,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','2026-06-15 12:00:00-03',true,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('45edf49b-99fa-54a6-95d6-5fb2eedfad77','178a0798-9967-5dd4-8b64-9bcd28a72760','178db496-4329-5849-99a3-2d180cd968d5',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d9182e64-298f-5ede-b3b3-3c4a175efac4','178a0798-9967-5dd4-8b64-9bcd28a72760','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4a47cd10-96f7-59fa-b838-e6aabd063963','178a0798-9967-5dd4-8b64-9bcd28a72760','af2d3ca8-f8be-56cd-ac53-e8458acc26be',15) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('972a1e48-ebbc-5b39-8edf-809ce268cad2','178a0798-9967-5dd4-8b64-9bcd28a72760','faf46e86-e7dc-5133-a121-76a5aff32d05',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f01178b1-81f8-5fc7-8d52-69edad62209f','178a0798-9967-5dd4-8b64-9bcd28a72760','36d4784f-b1b9-57ad-8c7c-30e9554332fd',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('74133bc4-fbd9-566a-bbe6-6b05f222d586','178a0798-9967-5dd4-8b64-9bcd28a72760','49687bda-7cc0-5c9f-8061-462b4671b2c3',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('40156f64-1fcb-5e5a-99e1-024059006d11','178a0798-9967-5dd4-8b64-9bcd28a72760','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c64fd4da-3739-5f66-86e7-527d41cf50d8','178a0798-9967-5dd4-8b64-9bcd28a72760','437b951c-d38d-5cc8-9545-f693f3de3c3f',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('ca236352-3540-5559-8797-b3837e371124','178a0798-9967-5dd4-8b64-9bcd28a72760','2a60d49e-fe5e-597c-8e5d-6cd6f964b6c0',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4256c90d-f3be-5e3a-829a-0aee9bd3fb95','178a0798-9967-5dd4-8b64-9bcd28a72760','81443584-84b6-5dee-b214-750f5203fc93',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6c3f35b0-7bb7-5ae5-8441-47123e2f2350','178a0798-9967-5dd4-8b64-9bcd28a72760','f0f27a20-055a-58a2-89fe-59347a9d1495',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d693a385-0656-5257-bfdb-29a2c3cab100','178a0798-9967-5dd4-8b64-9bcd28a72760','8b91e354-735e-5652-89ef-741d6253c6b3',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('27918978-6830-570e-bb28-5605b42eb35a','178a0798-9967-5dd4-8b64-9bcd28a72760','1c4d1aa7-eb98-5ed1-a6a8-a6afbfc40665',2) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Rivadavia';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('81622f15-cab7-5c01-8ba0-5a8243cd6d05','2026-06',loc_id,'ENTREGADO',admin_id,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','2026-06-15 12:00:00-03',true,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('05a33023-7a76-55f6-bfe2-31958b037144','81622f15-cab7-5c01-8ba0-5a8243cd6d05','178db496-4329-5849-99a3-2d180cd968d5',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('be61b378-d333-573f-aee7-3c10a2199f75','81622f15-cab7-5c01-8ba0-5a8243cd6d05','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('aa949f01-2982-52fe-baed-452367010c26','81622f15-cab7-5c01-8ba0-5a8243cd6d05','af2d3ca8-f8be-56cd-ac53-e8458acc26be',45) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c0639b84-a7a0-56ab-9342-de99d3f3ca18','81622f15-cab7-5c01-8ba0-5a8243cd6d05','faf46e86-e7dc-5133-a121-76a5aff32d05',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c481f09c-e5ff-507e-98f3-dddac02f75a2','81622f15-cab7-5c01-8ba0-5a8243cd6d05','39b20719-78dd-5915-9419-b99d69db10bc',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7bea0a59-9aa6-5fc7-9ad6-c0a374518cd4','81622f15-cab7-5c01-8ba0-5a8243cd6d05','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d98eb150-92f9-5958-a58b-50f33b84006b','81622f15-cab7-5c01-8ba0-5a8243cd6d05','1f1cb93c-0653-57a1-abe2-46348ec02c16',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('b2414bd6-a7f8-53fa-a35f-8165e1a33adc','81622f15-cab7-5c01-8ba0-5a8243cd6d05','49687bda-7cc0-5c9f-8061-462b4671b2c3',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('058e5ec9-3905-5577-a21e-890cee175cda','81622f15-cab7-5c01-8ba0-5a8243cd6d05','815e22cf-c683-578a-889f-90e49197233b',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('635454d5-b177-5138-807e-01284a8073af','81622f15-cab7-5c01-8ba0-5a8243cd6d05','331d5c08-0650-54d0-ac49-74e8e1b5b712',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1f6ba949-b4d5-5a2f-9082-be90d3d37020','81622f15-cab7-5c01-8ba0-5a8243cd6d05','8b91e354-735e-5652-89ef-741d6253c6b3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4aa5d47c-9ad2-5bd3-9320-2427d2a840f4','81622f15-cab7-5c01-8ba0-5a8243cd6d05','bd6d4f7b-79d7-58f4-abd3-3861159140b9',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('aa98d7d7-20ab-592a-9e0a-59056c1b163b','81622f15-cab7-5c01-8ba0-5a8243cd6d05','1c4d1aa7-eb98-5ed1-a6a8-a6afbfc40665',3) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'San Miguel';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('13989712-97f0-56b0-aab5-65e3d7c8f5b6','2026-06',loc_id,'ENTREGADO',admin_id,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','2026-06-15 12:00:00-03',true,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d3cf2f03-fa03-5a55-a017-3a743bc568ad','13989712-97f0-56b0-aab5-65e3d7c8f5b6','af2d3ca8-f8be-56cd-ac53-e8458acc26be',10) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('dc8f4915-7ef5-5ee2-ba1c-cdd56d7567d3','13989712-97f0-56b0-aab5-65e3d7c8f5b6','1c4d1aa7-eb98-5ed1-a6a8-a6afbfc40665',3) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Travi';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','2026-06',loc_id,'ENTREGADO',admin_id,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','2026-06-15 12:00:00-03',true,'2026-06-15 12:00:00-03','2026-06-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('122ffa0d-5ae5-5fb2-88df-f6cb0df31a17','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','178db496-4329-5849-99a3-2d180cd968d5',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('8a2f76b1-248c-59c5-bbcc-fcb5537fb8c7','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('b2b2b900-810a-53ac-8bd9-3d35f24b0eb7','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','b3aa412d-3884-5c24-a568-0f69d6ed7277',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a1cf76b6-6c55-5721-b631-f555530792f7','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','0977bbc1-55c4-507a-94ce-22023db87af4',10) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('58d005d1-cce0-59c4-90ba-de04c00a7360','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','af2d3ca8-f8be-56cd-ac53-e8458acc26be',15) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('b496f0a5-a667-59b1-8c2f-23a7d58aa25e','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','36d4784f-b1b9-57ad-8c7c-30e9554332fd',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('02f2595a-7af9-5791-890c-743ede3fc480','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','81f5aca0-7980-5bf3-9fee-b8c0a98c121a',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7d87bc05-34c1-50e1-838e-7a06920e7c74','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','39b20719-78dd-5915-9419-b99d69db10bc',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5c93d293-ccd0-5c9e-9a06-2df871f020af','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('b6942769-e4eb-55d6-bbbf-eb0c457454d2','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','7081ec17-9852-58b9-934f-690a9c3f54a4',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1149c921-d3b3-5796-9c5c-cd90e7578d10','018c5e4b-e2c3-588a-b19a-3ec67a46e0f3','1c4d1aa7-eb98-5ed1-a6a8-a6afbfc40665',5) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'CET';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('68c16f20-cbcc-5ce5-b302-58bbc89ec273','2026-07',loc_id,'ENTREGADO',admin_id,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','2026-07-15 12:00:00-03',true,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('345066b4-e6a5-5529-b494-3c25abfff0c5','68c16f20-cbcc-5ce5-b302-58bbc89ec273','178db496-4329-5849-99a3-2d180cd968d5',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('61cc51c2-9dda-570f-9ebc-d2c2da462ba4','68c16f20-cbcc-5ce5-b302-58bbc89ec273','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('79369adb-9953-5bb3-90cc-12ffbb42df9b','68c16f20-cbcc-5ce5-b302-58bbc89ec273','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a950ef6e-c4af-5232-a4cd-26c0d879f9ea','68c16f20-cbcc-5ce5-b302-58bbc89ec273','6608ee21-4f73-5050-8367-0f12debde52b',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('006b6f79-d19a-5673-90c7-95e70a78f07a','68c16f20-cbcc-5ce5-b302-58bbc89ec273','af2d3ca8-f8be-56cd-ac53-e8458acc26be',20) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4be400e2-5cd5-5570-9547-2243d425fbd4','68c16f20-cbcc-5ce5-b302-58bbc89ec273','faf46e86-e7dc-5133-a121-76a5aff32d05',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('fdbf7da9-073c-54ed-b855-cbdea6d7e3de','68c16f20-cbcc-5ce5-b302-58bbc89ec273','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1c6d8bac-b69c-56f3-832c-a99a13b815d4','68c16f20-cbcc-5ce5-b302-58bbc89ec273','7081ec17-9852-58b9-934f-690a9c3f54a4',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('37096de7-2316-541f-b0d5-2c9553ef0af3','68c16f20-cbcc-5ce5-b302-58bbc89ec273','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('724434f2-e8a1-543b-a0a9-dfe3e7c845ce','68c16f20-cbcc-5ce5-b302-58bbc89ec273','49687bda-7cc0-5c9f-8061-462b4671b2c3',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('eb91f938-cdc9-50bb-a98f-b8501937f37a','68c16f20-cbcc-5ce5-b302-58bbc89ec273','815e22cf-c683-578a-889f-90e49197233b',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('54abf8bb-b676-5c62-bf7f-9a560647e9f4','68c16f20-cbcc-5ce5-b302-58bbc89ec273','437b951c-d38d-5cc8-9545-f693f3de3c3f',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f9cebfbd-dd21-5ab2-a2cb-d8b8a270d376','68c16f20-cbcc-5ce5-b302-58bbc89ec273','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('9366a068-967f-5917-b67e-a692f0b3d9bb','68c16f20-cbcc-5ce5-b302-58bbc89ec273','22a3c04c-cc07-55fb-a755-e65f1d009c6c',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f9bcdb3e-15c8-5489-a687-c5c23a251dd7','68c16f20-cbcc-5ce5-b302-58bbc89ec273','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('13f36097-1fa0-5e63-85ca-866567587dfd','68c16f20-cbcc-5ce5-b302-58bbc89ec273','579cfcee-5514-5e9e-959e-9e1d5a633ef7',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c639e0ca-b422-530b-a822-9f1f490350dd','68c16f20-cbcc-5ce5-b302-58bbc89ec273','4e5a267f-2f6b-5399-b09f-a9d9e9fd7103',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Lazaristas';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','2026-07',loc_id,'ENTREGADO',admin_id,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','2026-07-15 12:00:00-03',true,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('367a1991-463a-5bd7-b33e-670e1d05542e','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','178db496-4329-5849-99a3-2d180cd968d5',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('792ba71c-97cd-531f-b133-7ce4f5ef45a6','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('97585635-09ef-5d58-9266-40ec19d84347','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','af2d3ca8-f8be-56cd-ac53-e8458acc26be',20) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1a2c4f47-13b0-5c9b-8324-6a25c247cd5e','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','faf46e86-e7dc-5133-a121-76a5aff32d05',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('902ddf0a-a91a-52bb-bcb6-cc16c61fea0f','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f3b88b7f-938e-56f6-b9a3-ee1200a7aaf5','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e02cd113-0359-5f51-ab2f-ca5ba65cd030','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a39ccb64-82d7-5a46-9d15-1298fec8d269','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','437b951c-d38d-5cc8-9545-f693f3de3c3f',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('0d0532f2-c50b-5d4f-8881-0d73a6b2830b','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','8b91e354-735e-5652-89ef-741d6253c6b3',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('300ac86e-a16f-5a5d-831d-bbe3f88a6221','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','bd6d4f7b-79d7-58f4-abd3-3861159140b9',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7a81551c-6d92-5bfc-b455-5785c2a0d0e7','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','579cfcee-5514-5e9e-959e-9e1d5a633ef7',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4394b1fd-c4a1-5ad6-8a0a-9a5eecc5b08d','ce380b8c-6799-5a41-bdcb-3790fb6cf1ab','4e5a267f-2f6b-5399-b09f-a9d9e9fd7103',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Rivadavia';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','2026-07',loc_id,'ENTREGADO',admin_id,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','2026-07-15 12:00:00-03',true,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('11c90261-c628-5b06-bd48-46441ebcb945','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','b3aa412d-3884-5c24-a568-0f69d6ed7277',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6910c8fd-ceac-5d15-a876-fae84c8b8c18','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','af2d3ca8-f8be-56cd-ac53-e8458acc26be',45) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('43e796c3-93fb-5bd0-9c4e-b6197d12fd1a','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','faf46e86-e7dc-5133-a121-76a5aff32d05',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('41757597-3e1c-51ca-818a-2c4511b71048','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','36d4784f-b1b9-57ad-8c7c-30e9554332fd',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('40d27649-56a2-5e85-9451-8cdad4d2d37b','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f2dbb9a0-b560-5baf-9af8-69c4cc4ec927','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','815e22cf-c683-578a-889f-90e49197233b',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6253de7f-33d1-534f-9429-ba47b67eebce','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','331d5c08-0650-54d0-ac49-74e8e1b5b712',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7ddbc55c-5c96-54f3-871a-6a9ea963b962','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','437b951c-d38d-5cc8-9545-f693f3de3c3f',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('dce200f9-898f-506d-8566-3e9ca25e3f9a','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('dccb65d7-e7ae-5526-a0b2-64450aa81a75','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','8b91e354-735e-5652-89ef-741d6253c6b3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f94def51-4971-5858-b010-01921c1f8bb8','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','bd6d4f7b-79d7-58f4-abd3-3861159140b9',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7f041818-7c7b-5366-aeef-9b7b8b9b52c9','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','579cfcee-5514-5e9e-959e-9e1d5a633ef7',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e2a46883-d1a9-5473-a05e-c44b09c73969','c62d949c-ac79-5bd5-a4c4-21762e2f2ec0','4e5a267f-2f6b-5399-b09f-a9d9e9fd7103',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'San Miguel';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('6450af8e-dc17-5e00-b6d3-c8ab6bbc3214','2026-07',loc_id,'ENTREGADO',admin_id,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','2026-07-15 12:00:00-03',true,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('9e052143-91d8-5881-a513-c8c840339607','6450af8e-dc17-5e00-b6d3-c8ab6bbc3214','af2d3ca8-f8be-56cd-ac53-e8458acc26be',50) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('ced0e472-6528-582e-856a-42bc9bb591ca','6450af8e-dc17-5e00-b6d3-c8ab6bbc3214','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f24b1ada-b185-5150-a4f8-7f7f96f7ce0a','6450af8e-dc17-5e00-b6d3-c8ab6bbc3214','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f65fab85-f4f2-52d4-94bc-aa7f4a62e5c7','6450af8e-dc17-5e00-b6d3-c8ab6bbc3214','579cfcee-5514-5e9e-959e-9e1d5a633ef7',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5b5c1440-8c1a-5032-bc36-e459e120804d','6450af8e-dc17-5e00-b6d3-c8ab6bbc3214','4e5a267f-2f6b-5399-b09f-a9d9e9fd7103',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Travi';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('ec39539d-6135-5d0f-8d37-3d7225a55480','2026-07',loc_id,'ENTREGADO',admin_id,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','2026-07-15 12:00:00-03',true,'2026-07-15 12:00:00-03','2026-07-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('9de9bc8b-de06-5db3-8d36-90e6cea6761c','ec39539d-6135-5d0f-8d37-3d7225a55480','178db496-4329-5849-99a3-2d180cd968d5',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('afb23106-9872-5850-bec4-28349b8c4ced','ec39539d-6135-5d0f-8d37-3d7225a55480','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('8d28acb3-5d7e-5c1e-9743-19f45e03f832','ec39539d-6135-5d0f-8d37-3d7225a55480','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e223a8ea-e55f-546e-8fd3-015d41cba1bd','ec39539d-6135-5d0f-8d37-3d7225a55480','af2d3ca8-f8be-56cd-ac53-e8458acc26be',10) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('cf57250a-89df-56ba-a5e2-eaa7df707065','ec39539d-6135-5d0f-8d37-3d7225a55480','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('27607e53-fb64-5900-904a-fe96533f15cf','ec39539d-6135-5d0f-8d37-3d7225a55480','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c4a47453-1b8d-5314-8c5d-fa979503ef70','ec39539d-6135-5d0f-8d37-3d7225a55480','8b91e354-735e-5652-89ef-741d6253c6b3',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7f5bb008-fdaf-5935-8084-4bb5d2716f49','ec39539d-6135-5d0f-8d37-3d7225a55480','4e5a267f-2f6b-5399-b09f-a9d9e9fd7103',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'CET';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('393779c3-ffef-5086-b7aa-7232d9fd6ce8','2026-08',loc_id,'ENTREGADO',admin_id,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','2026-08-15 12:00:00-03',true,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4574194b-228e-5dc6-83c1-1b83a419af1b','393779c3-ffef-5086-b7aa-7232d9fd6ce8','178db496-4329-5849-99a3-2d180cd968d5',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5fd0dc7a-74fb-5960-83a4-b89b4bbe857d','393779c3-ffef-5086-b7aa-7232d9fd6ce8','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e7e9674a-d4e1-5cad-a9be-0ab628e99921','393779c3-ffef-5086-b7aa-7232d9fd6ce8','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('731ae0ff-ec97-5782-ad1d-de4af611baaf','393779c3-ffef-5086-b7aa-7232d9fd6ce8','af2d3ca8-f8be-56cd-ac53-e8458acc26be',20) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6893a0c5-242c-55a6-924c-5cc04acd4087','393779c3-ffef-5086-b7aa-7232d9fd6ce8','faf46e86-e7dc-5133-a121-76a5aff32d05',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4bd7361b-803f-5319-8e14-453ea94d55c8','393779c3-ffef-5086-b7aa-7232d9fd6ce8','36d4784f-b1b9-57ad-8c7c-30e9554332fd',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('72a438ce-cb51-529a-a62a-b3aa75e66ba8','393779c3-ffef-5086-b7aa-7232d9fd6ce8','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('539dffb7-2caa-51d0-a4ec-219650509565','393779c3-ffef-5086-b7aa-7232d9fd6ce8','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('0886b851-46fb-5e38-a1cf-365f9fe06acf','393779c3-ffef-5086-b7aa-7232d9fd6ce8','7081ec17-9852-58b9-934f-690a9c3f54a4',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('375cf764-7b1c-5d05-bcd3-71fba218fe29','393779c3-ffef-5086-b7aa-7232d9fd6ce8','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('da7338c1-9a56-5fa1-a7f4-fcc909084ad9','393779c3-ffef-5086-b7aa-7232d9fd6ce8','815e22cf-c683-578a-889f-90e49197233b',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('54a5f8bd-589d-57d5-bdb4-f7cbb9c5e4bc','393779c3-ffef-5086-b7aa-7232d9fd6ce8','192f620b-5d55-5c2d-9f51-f8aee13aa702',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('62b1b618-baeb-5636-a293-42845e5e5a59','393779c3-ffef-5086-b7aa-7232d9fd6ce8','42588d69-4e60-5f58-b84a-b506c3866f33',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d7ccf583-b4ce-5852-80ae-4dd08285f255','393779c3-ffef-5086-b7aa-7232d9fd6ce8','437b951c-d38d-5cc8-9545-f693f3de3c3f',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('42b65699-c297-590f-8315-0f29f93ef93f','393779c3-ffef-5086-b7aa-7232d9fd6ce8','22a3c04c-cc07-55fb-a755-e65f1d009c6c',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f0c52d8c-47d7-55d1-bfa6-fe4e8669284b','393779c3-ffef-5086-b7aa-7232d9fd6ce8','8b91e354-735e-5652-89ef-741d6253c6b3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('df3538ea-56cc-58c9-9fc2-49830b58bafe','393779c3-ffef-5086-b7aa-7232d9fd6ce8','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d93ff546-addb-5dec-b87b-8a88b57f1d36','393779c3-ffef-5086-b7aa-7232d9fd6ce8','579cfcee-5514-5e9e-959e-9e1d5a633ef7',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('010774ed-e029-55ce-8a3a-e74ebd0d26a9','393779c3-ffef-5086-b7aa-7232d9fd6ce8','9eff4bf6-22e4-54be-a23e-84471007056d',2) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Lazaristas';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('abc60fe4-4049-54f4-b376-33b43b0f873d','2026-08',loc_id,'ENTREGADO',admin_id,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','2026-08-15 12:00:00-03',true,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c493e00c-fa83-5ec5-800c-f55e68c264d2','abc60fe4-4049-54f4-b376-33b43b0f873d','178db496-4329-5849-99a3-2d180cd968d5',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('bcfeacb0-5ccd-5ce3-aa4e-d710ff949c6c','abc60fe4-4049-54f4-b376-33b43b0f873d','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e75b7639-4173-532f-86c3-ae46ad64b442','abc60fe4-4049-54f4-b376-33b43b0f873d','b3aa412d-3884-5c24-a568-0f69d6ed7277',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e2a1abd6-77e8-5328-9243-65cc34a0142a','abc60fe4-4049-54f4-b376-33b43b0f873d','af2d3ca8-f8be-56cd-ac53-e8458acc26be',30) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('3dcd2506-b5b3-59c8-8c01-9a7600c883bd','abc60fe4-4049-54f4-b376-33b43b0f873d','faf46e86-e7dc-5133-a121-76a5aff32d05',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('ae8d0e3a-e39b-598b-8184-00eb8453f5ec','abc60fe4-4049-54f4-b376-33b43b0f873d','36d4784f-b1b9-57ad-8c7c-30e9554332fd',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('31d6f897-94e9-5164-bdf4-087c303417cb','abc60fe4-4049-54f4-b376-33b43b0f873d','7081ec17-9852-58b9-934f-690a9c3f54a4',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('fe083865-71b7-52e7-80bc-5fc8a47e4480','abc60fe4-4049-54f4-b376-33b43b0f873d','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('45fab324-c337-5169-ade1-25bb2ee3b456','abc60fe4-4049-54f4-b376-33b43b0f873d','8b91e354-735e-5652-89ef-741d6253c6b3',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('197bbc93-d3c8-5dff-8dd4-f3f00cc0fae2','abc60fe4-4049-54f4-b376-33b43b0f873d','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Rivadavia';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','2026-08',loc_id,'ENTREGADO',admin_id,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','2026-08-15 12:00:00-03',true,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('3c0ead0c-99dd-54ed-9a2f-62c6a834a813','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('55556deb-8ed4-5423-9687-6b9399c8976d','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','af2d3ca8-f8be-56cd-ac53-e8458acc26be',30) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a2ff069f-17d5-5593-a511-d32bbd3b89ab','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','faf46e86-e7dc-5133-a121-76a5aff32d05',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('24e8a82e-6ddc-5db3-971e-2528a6f04fc7','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','36d4784f-b1b9-57ad-8c7c-30e9554332fd',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d056d0ef-8b96-5897-8bfb-23ca2edb9998','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a9cfe5c6-a6d0-5c3e-a6b6-364ec2913f78','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','815e22cf-c683-578a-889f-90e49197233b',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('dbd574e7-3208-5405-b96b-ca8174586c86','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('114fe151-8561-5738-a459-eb4bf18610f6','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','8b91e354-735e-5652-89ef-741d6253c6b3',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('8f52e0db-d9ff-54c9-ad4a-522eb2be4deb','76cf82f7-8651-5d5b-a9b7-5dce2dbf2e57','bd6d4f7b-79d7-58f4-abd3-3861159140b9',4) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'San Miguel';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('7559d219-6dac-52d7-8f74-8a462b50819a','2026-08',loc_id,'ENTREGADO',admin_id,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','2026-08-15 12:00:00-03',true,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('0a7ec68b-e46f-5295-9a2c-d4ea35482b48','7559d219-6dac-52d7-8f74-8a462b50819a','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('2fe356ae-f39b-5be4-9d81-dd59581bf9d6','7559d219-6dac-52d7-8f74-8a462b50819a','af2d3ca8-f8be-56cd-ac53-e8458acc26be',50) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('be8a874e-10b9-5c4a-946f-d9e2ec1f2009','7559d219-6dac-52d7-8f74-8a462b50819a','39b20719-78dd-5915-9419-b99d69db10bc',12) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('989b9b01-9d3b-5c68-9bfc-945950d58d7f','7559d219-6dac-52d7-8f74-8a462b50819a','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c48a901b-1ec4-5c0f-9e83-cb1f6b776786','7559d219-6dac-52d7-8f74-8a462b50819a','bd6d4f7b-79d7-58f4-abd3-3861159140b9',6) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Travi';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('f77e13b8-740f-5ee7-94c1-778970a3e626','2026-08',loc_id,'ENTREGADO',admin_id,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','2026-08-15 12:00:00-03',true,'2026-08-15 12:00:00-03','2026-08-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('173c7517-7d7c-50a4-a0c7-d562bd69a77a','f77e13b8-740f-5ee7-94c1-778970a3e626','178db496-4329-5849-99a3-2d180cd968d5',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('01608403-77fb-5f84-bd7f-f47ab3458ddc','f77e13b8-740f-5ee7-94c1-778970a3e626','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('29f9cf2e-99ef-51cf-be60-f1804f19b695','f77e13b8-740f-5ee7-94c1-778970a3e626','0977bbc1-55c4-507a-94ce-22023db87af4',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f5c08582-ce14-5e3a-a4c9-faf3e59afd5e','f77e13b8-740f-5ee7-94c1-778970a3e626','af2d3ca8-f8be-56cd-ac53-e8458acc26be',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('66c49aff-2f6a-53c9-976d-481b36fc3e7e','f77e13b8-740f-5ee7-94c1-778970a3e626','faf46e86-e7dc-5133-a121-76a5aff32d05',10) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('cc1cf9e9-fe31-55a1-b58f-98287ea3ac0b','f77e13b8-740f-5ee7-94c1-778970a3e626','36d4784f-b1b9-57ad-8c7c-30e9554332fd',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('cca52f31-941b-5ff4-bd88-bf43f9ba2385','f77e13b8-740f-5ee7-94c1-778970a3e626','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('58676b87-f81b-54cf-b5c3-3b776df267b0','f77e13b8-740f-5ee7-94c1-778970a3e626','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4c7be1f9-2c08-520a-a468-a4d5edb4ac7c','f77e13b8-740f-5ee7-94c1-778970a3e626','22a3c04c-cc07-55fb-a755-e65f1d009c6c',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('3b929e8e-377f-5dd7-a5f0-f8efa27d157f','f77e13b8-740f-5ee7-94c1-778970a3e626','8b91e354-735e-5652-89ef-741d6253c6b3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('88377c1a-1f0d-5632-aaa1-bfc0b1aac546','f77e13b8-740f-5ee7-94c1-778970a3e626','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('0e26e51a-3429-5d40-a48f-d7bd9004d27c','f77e13b8-740f-5ee7-94c1-778970a3e626','4e5a267f-2f6b-5399-b09f-a9d9e9fd7103',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'CET';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('7e800346-c624-51a7-b09f-6d655d8d58a0','2026-10',loc_id,'ENTREGADO',admin_id,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','2026-10-15 12:00:00-03',true,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('76e75d78-abbb-5649-9523-2487bd03d0c8','7e800346-c624-51a7-b09f-6d655d8d58a0','178db496-4329-5849-99a3-2d180cd968d5',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7568d293-470c-5cdd-9d07-33c312d6a8f9','7e800346-c624-51a7-b09f-6d655d8d58a0','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('babcccb3-698e-5160-b483-e3c374b31d09','7e800346-c624-51a7-b09f-6d655d8d58a0','af2d3ca8-f8be-56cd-ac53-e8458acc26be',20) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('eb407638-db84-5310-804e-9fd3e4f5546e','7e800346-c624-51a7-b09f-6d655d8d58a0','faf46e86-e7dc-5133-a121-76a5aff32d05',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('20a59ff7-14c7-510f-a86f-493611656cca','7e800346-c624-51a7-b09f-6d655d8d58a0','36d4784f-b1b9-57ad-8c7c-30e9554332fd',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('56e45261-7e88-554f-8fa5-7357ce498176','7e800346-c624-51a7-b09f-6d655d8d58a0','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('17d582d7-6819-54ee-90a5-685b1bec1ade','7e800346-c624-51a7-b09f-6d655d8d58a0','7081ec17-9852-58b9-934f-690a9c3f54a4',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('531ecaaa-acef-5785-ae7d-b5a8b0fe6883','7e800346-c624-51a7-b09f-6d655d8d58a0','1f1cb93c-0653-57a1-abe2-46348ec02c16',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6d1c0e71-5bff-5b45-8a76-fde437a317e5','7e800346-c624-51a7-b09f-6d655d8d58a0','49687bda-7cc0-5c9f-8061-462b4671b2c3',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e9dbf51e-0758-5833-9e9f-d54b0c1b1c87','7e800346-c624-51a7-b09f-6d655d8d58a0','815e22cf-c683-578a-889f-90e49197233b',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a5f8ccd0-3080-5186-825d-03d9c19130a2','7e800346-c624-51a7-b09f-6d655d8d58a0','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('16c43a35-59e8-576f-a5ae-9e69a8cb73b2','7e800346-c624-51a7-b09f-6d655d8d58a0','2a60d49e-fe5e-597c-8e5d-6cd6f964b6c0',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6045163b-1970-52cf-a3d1-0d660d1ba116','7e800346-c624-51a7-b09f-6d655d8d58a0','8b91e354-735e-5652-89ef-741d6253c6b3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('291c9edf-87ac-52eb-befb-af3620fa4a62','7e800346-c624-51a7-b09f-6d655d8d58a0','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('fe8e6d5a-6db1-5c97-af3b-eac589165ca8','7e800346-c624-51a7-b09f-6d655d8d58a0','9eff4bf6-22e4-54be-a23e-84471007056d',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Lazaristas';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('8819fb0d-d250-5eb1-acd8-47df795664e8','2026-10',loc_id,'ENTREGADO',admin_id,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','2026-10-15 12:00:00-03',true,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('47ee9d6b-163f-5c5d-aa4c-b14cea521e80','8819fb0d-d250-5eb1-acd8-47df795664e8','af2d3ca8-f8be-56cd-ac53-e8458acc26be',10) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a173821e-85a4-5181-add4-7aafffdd0966','8819fb0d-d250-5eb1-acd8-47df795664e8','faf46e86-e7dc-5133-a121-76a5aff32d05',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('23697f53-a5fe-5b92-8274-4b3077899902','8819fb0d-d250-5eb1-acd8-47df795664e8','7081ec17-9852-58b9-934f-690a9c3f54a4',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('afc7e668-0fff-5c69-869a-053bdc1c2a62','8819fb0d-d250-5eb1-acd8-47df795664e8','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('abd62be2-a8d2-5492-9576-00e1dcef5e60','8819fb0d-d250-5eb1-acd8-47df795664e8','815e22cf-c683-578a-889f-90e49197233b',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5b1432ea-9839-5070-acf2-d38bf1a739e6','8819fb0d-d250-5eb1-acd8-47df795664e8','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('dd09ec9e-b7f6-5cfd-ba06-f362961ab26f','8819fb0d-d250-5eb1-acd8-47df795664e8','437b951c-d38d-5cc8-9545-f693f3de3c3f',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7187dd35-daa2-51dd-b4a9-3f6becc94075','8819fb0d-d250-5eb1-acd8-47df795664e8','8b91e354-735e-5652-89ef-741d6253c6b3',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('2ecb6b3b-6169-5c19-8653-ba028f562be1','8819fb0d-d250-5eb1-acd8-47df795664e8','9d6dc670-4cba-5b98-809f-9f95265cf3d6',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('95c386fa-73e6-55cf-b6b0-ba250d37a65c','8819fb0d-d250-5eb1-acd8-47df795664e8','fd44726a-44c1-59fe-be8f-4ea0dc3ff532',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1de5c70a-09f5-5ed2-87ec-6fc240b8337b','8819fb0d-d250-5eb1-acd8-47df795664e8','98e05860-070b-55d9-ad7e-93d7ab232764',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Rivadavia';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('fa7052bf-52f3-5bb1-83cb-d534a93f60a7','2026-10',loc_id,'ENTREGADO',admin_id,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','2026-10-15 12:00:00-03',true,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('de4c0ac8-48ed-5d0f-b879-ec2b0f85fc11','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','af2d3ca8-f8be-56cd-ac53-e8458acc26be',30) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('84866088-b5e5-500f-ae98-17d043c351d6','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','faf46e86-e7dc-5133-a121-76a5aff32d05',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c44302ad-ffbe-5034-b994-9d25ba20a4f8','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6f699409-79a2-59b2-8379-572c2bf69e9d','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('9f7fd795-454f-5db8-9690-473d05c783c0','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','815e22cf-c683-578a-889f-90e49197233b',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f78fdc77-d3a0-538c-802e-5f62c3f0daea','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','331d5c08-0650-54d0-ac49-74e8e1b5b712',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('66739206-04c1-574e-93bd-cb6be9918e88','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e413c8ef-6f1b-5a99-8ab1-82230a405273','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','437b951c-d38d-5cc8-9545-f693f3de3c3f',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('08895cba-9de6-5e16-82f4-2d7783cf9e90','fa7052bf-52f3-5bb1-83cb-d534a93f60a7','5c923bb2-8c7e-5703-b4df-2ef32f5eabe9',3) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'San Miguel';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('9be3d576-803b-56ac-8da1-bfc166b544d7','2026-10',loc_id,'ENTREGADO',admin_id,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','2026-10-15 12:00:00-03',true,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('3e3fc762-0cb5-5fb9-91a7-ac474f2dec1f','9be3d576-803b-56ac-8da1-bfc166b544d7','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f5aaec26-4381-5a2a-9a80-7a4ce6cc94ca','9be3d576-803b-56ac-8da1-bfc166b544d7','b3aa412d-3884-5c24-a568-0f69d6ed7277',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('1bcafdb7-eef9-55b9-91e2-1f5beb4b4fa6','9be3d576-803b-56ac-8da1-bfc166b544d7','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('3798ba74-0c24-5e4a-91c7-07ae42af1f2e','9be3d576-803b-56ac-8da1-bfc166b544d7','49687bda-7cc0-5c9f-8061-462b4671b2c3',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5e0f0b37-5f0b-598b-9513-818e63c39f68','9be3d576-803b-56ac-8da1-bfc166b544d7','437b951c-d38d-5cc8-9545-f693f3de3c3f',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('be23c2db-4791-55fc-9001-a4e60c7d5662','9be3d576-803b-56ac-8da1-bfc166b544d7','bd6d4f7b-79d7-58f4-abd3-3861159140b9',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7fa78c2b-7bda-571e-be61-4552faf331a2','9be3d576-803b-56ac-8da1-bfc166b544d7','579cfcee-5514-5e9e-959e-9e1d5a633ef7',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('46950f31-d47b-5f3e-9af0-7e03cddbfbdb','9be3d576-803b-56ac-8da1-bfc166b544d7','9d6dc670-4cba-5b98-809f-9f95265cf3d6',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6991f712-f4f4-538a-97e2-24be634de133','9be3d576-803b-56ac-8da1-bfc166b544d7','b9d49d02-8c4a-523e-ab4c-d2754404e7ad',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('57bf5b41-637c-5773-83fa-a1bddea62216','9be3d576-803b-56ac-8da1-bfc166b544d7','98e05860-070b-55d9-ad7e-93d7ab232764',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f4f7182e-92a5-5dd0-9f50-99007cfbb722','9be3d576-803b-56ac-8da1-bfc166b544d7','c9787eb2-764a-57f2-9923-3d06c51509e7',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Travi';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('eaf742f8-b91d-5843-a435-419d0013c618','2026-10',loc_id,'ENTREGADO',admin_id,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','2026-10-15 12:00:00-03',true,'2026-10-15 12:00:00-03','2026-10-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('3f4b3a78-b9f0-5dff-ae96-e34272cbe734','eaf742f8-b91d-5843-a435-419d0013c618','178db496-4329-5849-99a3-2d180cd968d5',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('cdd0597d-9c42-5d98-8f11-2b4de1c69069','eaf742f8-b91d-5843-a435-419d0013c618','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('2a16fac7-c2bb-542a-ab1d-f76f030ea967','eaf742f8-b91d-5843-a435-419d0013c618','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('882fb615-2144-5326-9955-8a229448aa6e','eaf742f8-b91d-5843-a435-419d0013c618','7081ec17-9852-58b9-934f-690a9c3f54a4',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('95db9ab0-3c1f-54e0-b074-7a38033f1684','eaf742f8-b91d-5843-a435-419d0013c618','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('dc2049ab-3e65-5558-a823-b5dc62250d52','eaf742f8-b91d-5843-a435-419d0013c618','437b951c-d38d-5cc8-9545-f693f3de3c3f',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('3c9f0cdd-ccf5-5b86-8622-35970f3c6249','eaf742f8-b91d-5843-a435-419d0013c618','42588d69-4e60-5f58-b84a-b506c3866f33',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('ddf8bf3d-60d3-5ab7-81a5-f0021573993c','eaf742f8-b91d-5843-a435-419d0013c618','8b91e354-735e-5652-89ef-741d6253c6b3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('0e2c41a5-41b9-5ec8-9f43-7dbdfd42b634','eaf742f8-b91d-5843-a435-419d0013c618','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'CET';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','2026-11',loc_id,'ENTREGADO',admin_id,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','2026-11-15 12:00:00-03',true,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('290e51ca-041f-5f35-84b1-270d23a667e3','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('39a40f98-f9e7-5702-8ade-032404d6a664','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('867b1469-8b0e-56a4-b606-1a205af9de4a','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','607378c5-83ae-5493-9421-cf9dc321b37c',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('eb1984f8-2a04-5051-a81f-9aaeca0431f4','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','af2d3ca8-f8be-56cd-ac53-e8458acc26be',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('30a40ca3-4852-5703-910d-ece58f11a466','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','c5be917e-2dce-5741-9039-839ad2dca9e5',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('17d607c2-7763-5e02-892d-22ce6ad093e6','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','7081ec17-9852-58b9-934f-690a9c3f54a4',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5199c4a5-8ced-5881-bccf-db6353776f9d','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('e5fab3b2-4f35-5bfd-9248-1d830e97c0d9','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','49687bda-7cc0-5c9f-8061-462b4671b2c3',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('2977a71a-8234-50ec-9f33-c3304547c76b','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','815e22cf-c683-578a-889f-90e49197233b',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('36390dcc-c0af-5937-86db-42e9e3988a37','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a2905551-8ddc-57f7-ab5d-92911e8b210d','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','8b91e354-735e-5652-89ef-741d6253c6b3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('08204e79-548f-5399-a308-6b13b7f5b371','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','bd6d4f7b-79d7-58f4-abd3-3861159140b9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a01ef640-cb99-5ab5-8021-68a7aa32bc76','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','579cfcee-5514-5e9e-959e-9e1d5a633ef7',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('c73fc6f5-35b0-5869-a687-ccfbf9f90dcb','44c8c8f0-f5f3-5381-b7b1-c77caa666ec5','42588d69-4e60-5f58-b84a-b506c3866f33',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Lazaristas';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('95cfdf1f-d59e-5393-9a95-f405acc821f3','2026-11',loc_id,'ENTREGADO',admin_id,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','2026-11-15 12:00:00-03',true,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('63145d72-4e3c-51b2-9bce-7d95e42d4109','95cfdf1f-d59e-5393-9a95-f405acc821f3','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('de8a69ce-9abb-5dd8-81b7-ddb257caa822','95cfdf1f-d59e-5393-9a95-f405acc821f3','b3aa412d-3884-5c24-a568-0f69d6ed7277',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6439c7fe-fe7c-59cc-9670-0365786812bc','95cfdf1f-d59e-5393-9a95-f405acc821f3','af2d3ca8-f8be-56cd-ac53-e8458acc26be',15) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('ba87c2c0-0aef-54a5-aa89-d60473818cc5','95cfdf1f-d59e-5393-9a95-f405acc821f3','faf46e86-e7dc-5133-a121-76a5aff32d05',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('775786b4-a4b9-5441-9787-dd4865007a20','95cfdf1f-d59e-5393-9a95-f405acc821f3','1ce023b5-39ac-59bf-bc07-5f1ff9ff3a18',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('a61de815-0163-5db8-bd5c-2f00a4ab5001','95cfdf1f-d59e-5393-9a95-f405acc821f3','1f1cb93c-0653-57a1-abe2-46348ec02c16',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('63bdf461-30d4-5968-b4da-0a90ff4b7f23','95cfdf1f-d59e-5393-9a95-f405acc821f3','49687bda-7cc0-5c9f-8061-462b4671b2c3',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4f3a6950-a18b-549b-a701-594975c755b0','95cfdf1f-d59e-5393-9a95-f405acc821f3','f0f27a20-055a-58a2-89fe-59347a9d1495',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('db18fd40-4947-5dc9-844f-ba744c74db38','95cfdf1f-d59e-5393-9a95-f405acc821f3','bd6d4f7b-79d7-58f4-abd3-3861159140b9',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('295358c3-023a-5ff9-9f48-37a76963d67e','95cfdf1f-d59e-5393-9a95-f405acc821f3','ae189b7d-4731-5b2f-90cf-d6d2e29978c7',3) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Rivadavia';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('f4e58236-561d-5d48-9c71-d7c7a714de4c','2026-11',loc_id,'ENTREGADO',admin_id,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','2026-11-15 12:00:00-03',true,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('9b14a6d0-c66d-59b1-b9cd-2fa6c4edb54e','f4e58236-561d-5d48-9c71-d7c7a714de4c','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f83a41f5-bde7-516d-8bdf-5870fdf6a6eb','f4e58236-561d-5d48-9c71-d7c7a714de4c','b3aa412d-3884-5c24-a568-0f69d6ed7277',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('f7834129-79af-5128-b496-9e0d9a3d92f5','f4e58236-561d-5d48-9c71-d7c7a714de4c','2d15b27b-c069-504d-b038-96b131a49864',30) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d185f18b-2654-5192-8e7a-7713b29d7693','f4e58236-561d-5d48-9c71-d7c7a714de4c','c5be917e-2dce-5741-9039-839ad2dca9e5',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('fe069413-f169-500a-853d-98c004162dac','f4e58236-561d-5d48-9c71-d7c7a714de4c','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('60fb5136-7b41-57f3-bc17-c4b2d74f2244','f4e58236-561d-5d48-9c71-d7c7a714de4c','9708880b-f6cb-5d63-8a6e-3fdbe761c3c9',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('31d40dfb-1eb2-53b1-a9fb-8aafd1ae27d6','f4e58236-561d-5d48-9c71-d7c7a714de4c','1f1cb93c-0653-57a1-abe2-46348ec02c16',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('74ea4808-eb23-55af-86de-9e1ff106a932','f4e58236-561d-5d48-9c71-d7c7a714de4c','49687bda-7cc0-5c9f-8061-462b4671b2c3',1) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('88ebbfa0-c551-54ec-9803-2cc4303edd59','f4e58236-561d-5d48-9c71-d7c7a714de4c','815e22cf-c683-578a-889f-90e49197233b',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('864f42ef-9c59-58ea-90c5-1017fe428659','f4e58236-561d-5d48-9c71-d7c7a714de4c','331d5c08-0650-54d0-ac49-74e8e1b5b712',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('d6e88bb3-dcba-5915-9e6d-adf7ee58e744','f4e58236-561d-5d48-9c71-d7c7a714de4c','e32b8cf8-d106-5d22-86ca-63b7b27ed45a',5) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('7517dada-8d51-5098-9785-1db769e58309','f4e58236-561d-5d48-9c71-d7c7a714de4c','bd6d4f7b-79d7-58f4-abd3-3861159140b9',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4f5b7be1-1288-5d98-b53c-39623ada468f','f4e58236-561d-5d48-9c71-d7c7a714de4c','579cfcee-5514-5e9e-959e-9e1d5a633ef7',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('5070075b-9d9d-58aa-9053-6dd56d7c64b6','f4e58236-561d-5d48-9c71-d7c7a714de4c','5c923bb2-8c7e-5703-b4df-2ef32f5eabe9',3) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'San Miguel';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('d6a83d1b-ed13-5acf-995d-19014cd58d15','2026-11',loc_id,'ENTREGADO',admin_id,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','2026-11-15 12:00:00-03',true,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('45ba06fd-cf82-5a14-9be4-be2fc73a4e90','d6a83d1b-ed13-5acf-995d-19014cd58d15','657d6bb2-95ab-52c7-bfc2-5c1abddc51a8',6) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('4e989b9f-92e1-59dd-94bf-d7e2e169f3b8','d6a83d1b-ed13-5acf-995d-19014cd58d15','b3aa412d-3884-5c24-a568-0f69d6ed7277',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('91574a69-3f32-527b-a23b-f6820dad578e','d6a83d1b-ed13-5acf-995d-19014cd58d15','af2d3ca8-f8be-56cd-ac53-e8458acc26be',50) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('fa5e14ed-7439-57e9-b8b4-f476af1b44fb','d6a83d1b-ed13-5acf-995d-19014cd58d15','c5be917e-2dce-5741-9039-839ad2dca9e5',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('01863d91-caf7-58b0-96d5-e41931b8a03e','d6a83d1b-ed13-5acf-995d-19014cd58d15','2f3d2ff9-16f7-5224-8a5f-a204cc2f1c95',2) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('6d8ff7c1-ce15-56bc-b832-97edb463bf09','d6a83d1b-ed13-5acf-995d-19014cd58d15','b9d49d02-8c4a-523e-ab4c-d2754404e7ad',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('03f7bb5b-4d10-5119-8c38-7325796a9611','d6a83d1b-ed13-5acf-995d-19014cd58d15','49687bda-7cc0-5c9f-8061-462b4671b2c3',3) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('54595535-5611-5a7b-b470-05d637539729','d6a83d1b-ed13-5acf-995d-19014cd58d15','8b91e354-735e-5652-89ef-741d6253c6b3',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('334e3081-9ae0-5cd4-8cdd-f87e06c5dd4f','d6a83d1b-ed13-5acf-995d-19014cd58d15','bd6d4f7b-79d7-58f4-abd3-3861159140b9',4) ON CONFLICT DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('484eadbe-4327-531c-95ea-da613a47fb87','d6a83d1b-ed13-5acf-995d-19014cd58d15','579cfcee-5514-5e9e-959e-9e1d5a633ef7',1) ON CONFLICT DO NOTHING;
  END IF;
  SELECT "id" INTO loc_id FROM "Location" WHERE "name" = 'Travi';
  IF loc_id IS NOT NULL THEN
    INSERT INTO "CleaningOrder" ("id","month","locationId","status","createdById","sentAt","purchasedAt","deliveredAt","stockApplied","createdAt","updatedAt","note")
    VALUES ('8d41ca5c-38ad-56ae-8e44-df35bbaedf50','2026-11',loc_id,'ENTREGADO',admin_id,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','2026-11-15 12:00:00-03',true,'2026-11-15 12:00:00-03','2026-11-15 12:00:00-03','Importado de la planilla de compras') ON CONFLICT ("month","locationId") DO NOTHING;
    INSERT INTO "CleaningOrderItem" ("id","orderId","productId","quantity") VALUES ('b419da40-49df-5642-b69b-63ee62f07feb','8d41ca5c-38ad-56ae-8e44-df35bbaedf50','af2d3ca8-f8be-56cd-ac53-e8458acc26be',15) ON CONFLICT DO NOTHING;
  END IF;
END $$;
