-- Cuenta real de administrador (Alberto). Contraseña provisoria: se cambia al primer ingreso.
INSERT INTO "User" ("id","email","name","passwordHash","mustChangePassword","role","permissions","active")
SELECT gen_random_uuid()::text, 'afleites@moebiuscentroterapeutico.com', 'Alberto Fleites', '$2b$10$a3Ua4lphpfex8OK/uXfVsOo0EUQYupWfLP3jUxX1wiDW8eaAYsdLq', true, 'GERENTE',
  ARRAY['CREAR_TICKETS','CARGAR_PRESUPUESTOS','APROBAR_PRESUPUESTOS','CARGAR_FACTURAS','REGISTRAR_PAGOS','VER_TESORERIA','CAMBIAR_URGENCIA','VER_TODOS_LOS_TICKETS','ADMINISTRAR_USUARIOS']::"Permission"[], true
WHERE NOT EXISTS (SELECT 1 FROM "User" WHERE "email" = 'afleites@moebiuscentroterapeutico.com');
