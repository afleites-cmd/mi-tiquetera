-- Los administradores, gerentes y compras/mantenimiento ven el stock de limpieza
UPDATE "User" SET "permissions" = array_append("permissions", 'VER_LIMPIEZA'::"Permission")
WHERE "role" IN ('ADMINISTRADOR','GERENTE','MANTENIMIENTO') AND NOT ('VER_LIMPIEZA'::"Permission" = ANY("permissions"));
