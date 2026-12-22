-- Administradores, gerentes y compras ven también el stock de papelería
UPDATE "User" SET "permissions" = array_append("permissions", 'VER_PAPELERIA'::"Permission")
WHERE "role" IN ('ADMINISTRADOR','GERENTE','MANTENIMIENTO') AND NOT ('VER_PAPELERIA'::"Permission" = ANY("permissions"));
