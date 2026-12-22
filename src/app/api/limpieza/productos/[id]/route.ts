// PATCH  /api/limpieza/productos/[id] — editar nombre/marca/presentación/foto/categoría/activo (VER_LIMPIEZA)
// DELETE /api/limpieza/productos/[id] — eliminar (admin); si tiene movimientos, se desactiva
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { isAdmin } from "@/lib/permissions";
import { auditar, assertGestionaStock, areaDeProducto, veArea } from "@/lib/limpieza";
import { deleteAttachment } from "@/lib/blob";

const schema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100).optional(),
  brand: z.string().trim().max(60).nullable().optional(),
  presentation: z.string().trim().max(60).nullable().optional(),
  photoUrl: z.string().min(1).refine((u) => /^https?:\/\//i.test(u) || u.startsWith("/uploads/"), "La dirección de la imagen tiene que empezar con http(s)://").nullable().optional(),
  active: z.boolean().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  try {
    const area = await areaDeProducto(id);
    if (!veArea(user, area)) throw new HttpError(403, "Sin acceso a esa área de stock");
    assertGestionaStock(user, area);
    const prev = await prisma.cleaningProduct.findUnique({ where: { id } });
    if (!prev) throw new HttpError(404, "Producto no encontrado");
    const p = await prisma.cleaningProduct.update({ where: { id }, data: parsed.data });
    const cambios = Object.keys(parsed.data).map((k) => ({ photoUrl: "foto", active: "activo", categoryId: "categoría", name: "nombre", brand: "marca", presentation: "presentación" } as Record<string, string>)[k] ?? k);
    await auditar(prisma, { entity: "producto", entityId: id, action: "cambio", summary: `${prev.name}: cambió ${cambios.join(", ")}${parsed.data.active === false ? " (desactivado)" : parsed.data.active === true ? " (reactivado)" : ""}`, before: prev, after: p, userId: user.id });
    if (parsed.data.photoUrl !== undefined && prev.photoUrl && prev.photoUrl !== parsed.data.photoUrl) await deleteAttachment(prev.photoUrl);
    return NextResponse.json(p);
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/productos/id]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  try {
    const area = await areaDeProducto(id);
    if (!veArea(user, area)) throw new HttpError(403, "Sin acceso a esa área de stock");
    assertGestionaStock(user, area);
    const p = await prisma.cleaningProduct.findUnique({ where: { id }, include: { _count: { select: { moves: true } } } });
    if (!p) throw new HttpError(404, "Producto no encontrado");
    if (p._count.moves > 0 && !isAdmin(user)) throw new HttpError(409, "El producto tiene movimientos: sólo se puede desactivar");
    await prisma.cleaningProduct.delete({ where: { id } });
    await auditar(prisma, { entity: "producto", entityId: id, action: "baja", summary: `Producto eliminado: ${p.name}${p._count.moves ? ` (con ${p._count.moves} movimientos)` : ""}`, before: p, userId: user.id });
    if (p.photoUrl) await deleteAttachment(p.photoUrl);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/productos/delete]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
