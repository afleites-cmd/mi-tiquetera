import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { PanelUsuarios } from "@/components/usuarios/PanelUsuarios";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const me = await requirePermission("ADMINISTRAR_USUARIOS");
  const usuarios = await prisma.user.findMany({
    select: { id: true, name: true, email: true, dni: true, locationId: true, role: true, permissions: true, active: true, mustChangePassword: true, resetRequestedAt: true },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });
  const sedes = await prisma.location.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Usuarios</h1>
      <PanelUsuarios usuarios={usuarios.map((u) => ({ ...u, resetRequestedAt: u.resetRequestedAt?.toISOString() ?? null }))} meId={me.id} sedes={sedes} />
    </main>
  );
}
