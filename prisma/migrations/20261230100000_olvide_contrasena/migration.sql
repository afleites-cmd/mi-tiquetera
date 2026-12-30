-- "Olvidé mi contraseña": el usuario pide blanqueo desde el login y el administrador lo resuelve
ALTER TABLE "User" ADD COLUMN "resetRequestedAt" TIMESTAMP(3);
