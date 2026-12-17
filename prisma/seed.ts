// Datos iniciales: sedes y un usuario por rol (contraseña "1234" para todos).
// Ejecutar: npm run db:seed
import "dotenv/config";
import { PrismaClient, Role } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { ROLE_DEFAULTS } from "../src/lib/permissions";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const SEDES = ["San Miguel", "Rivadavia", "Travi", "Lazaristas", "CET", "Ameghino"];

const USERS: { email: string; name: string; role: Role }[] = [
  { email: "solicitante@demo.com", name: "Solicitante", role: "SOLICITANTE" },
  { email: "mantenimiento@demo.com", name: "Mantenimiento", role: "MANTENIMIENTO" },
  { email: "gerente@demo.com", name: "Gerente", role: "GERENTE" },
  { email: "tesoreria@demo.com", name: "Tesorería", role: "TESORERIA" },
];

async function main() {
  for (const name of SEDES) {
    await prisma.location.upsert({ where: { name }, update: {}, create: { name } });
  }

  const passwordHash = await hash("1234", 10);
  for (const u of USERS) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role, permissions: ROLE_DEFAULTS[u.role] },
      create: { ...u, permissions: ROLE_DEFAULTS[u.role], passwordHash },
    });
  }

  console.log("Seed listo. Usuarios (contraseña 1234):");
  USERS.forEach((u) => console.log(`  ${u.role.padEnd(14)} ${u.email}`));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
