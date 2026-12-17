-- Usuarios reales de Moebius. Contraseña provisoria: se cambia al primer ingreso.
INSERT INTO "User" ("id","email","name","passwordHash","mustChangePassword","role","permissions","active")
SELECT gen_random_uuid()::text, 'tesoreria@moebiuscentroterapeutico.com', 'María Duffau', '$2b$10$.0JliGwMvU8sePQ3ZaZqmO5DNjAF3.imvhUdzvffRVQXM81pzpyyu', true, 'MANTENIMIENTO', ARRAY['CREAR_TICKETS','CARGAR_PRESUPUESTOS','CARGAR_FACTURAS','CAMBIAR_URGENCIA','VER_TODOS_LOS_TICKETS']::"Permission"[], true
WHERE NOT EXISTS (SELECT 1 FROM "User" WHERE "email" = 'tesoreria@moebiuscentroterapeutico.com');

INSERT INTO "User" ("id","email","name","passwordHash","mustChangePassword","role","permissions","active")
SELECT gen_random_uuid()::text, 'nicolastiberio@moebiuscentroterapeutico.com', 'Nicolás Tiberio', '$2b$10$xZT6mNjUWbuA0gHgGqH66ebR.dcEVhBmkkOxKGNTpTlJ7Oi9p07V.', true, 'MANTENIMIENTO', ARRAY['CREAR_TICKETS','CARGAR_PRESUPUESTOS','CARGAR_FACTURAS','CAMBIAR_URGENCIA','VER_TODOS_LOS_TICKETS']::"Permission"[], true
WHERE NOT EXISTS (SELECT 1 FROM "User" WHERE "email" = 'nicolastiberio@moebiuscentroterapeutico.com');

INSERT INTO "User" ("id","email","name","passwordHash","mustChangePassword","role","permissions","active")
SELECT gen_random_uuid()::text, 'gstoppello@moebiuscentroterapeutico.com', 'Guillermo Stoppello', '$2b$10$zOKXklYAlLCTHfAqrMyOmuI/OHti3K.2NAndzTqLLQSvY8p/ShiVe', true, 'GERENTE', ARRAY['CREAR_TICKETS','CARGAR_PRESUPUESTOS','APROBAR_PRESUPUESTOS','CARGAR_FACTURAS','REGISTRAR_PAGOS','VER_TESORERIA','CAMBIAR_URGENCIA','VER_TODOS_LOS_TICKETS','ADMINISTRAR_USUARIOS']::"Permission"[], true
WHERE NOT EXISTS (SELECT 1 FROM "User" WHERE "email" = 'gstoppello@moebiuscentroterapeutico.com');

INSERT INTO "User" ("id","email","name","passwordHash","mustChangePassword","role","permissions","active")
SELECT gen_random_uuid()::text, 'finanzas@moebiuscentroterapeutico.com', 'Pamela Carela', '$2b$10$1O1sEHNoS/2kL8Mp6PeGQeoj71b5MuCQPL8hkPCFd.huhdAWcrYVW', true, 'TESORERIA', ARRAY['CREAR_TICKETS','REGISTRAR_PAGOS','VER_TESORERIA','VER_TODOS_LOS_TICKETS']::"Permission"[], true
WHERE NOT EXISTS (SELECT 1 FROM "User" WHERE "email" = 'finanzas@moebiuscentroterapeutico.com');

-- Usuarios de prueba: fuera de servicio
UPDATE "User" SET "active" = false WHERE "email" IN ('solicitante@demo.com','mantenimiento@demo.com','gerente@demo.com','tesoreria@demo.com');
