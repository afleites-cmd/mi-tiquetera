// GET  /api/limpieza/productos — lista del catálogo (id, nombre, marca, presentación, categoría, foto)
// POST /api/limpieza/productos { categoryId, name, brand?, presentation?, photoUrl? } — alta de producto (VER_LIMPIEZA)
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { assertLimpieza, auditar, assertGestionaStock, esArea, veArea, type Area } from "@/lib/limpieza";

const schema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  brand: z.string().trim().max(60).optional(),
  presentation: z.string().trim().max(60).optional(),
  photoUrl: z.string().min(1).optional(),
});

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const a = new URL(req.url).searchParams.get("area");
  const area: Area = esArea(a) ? a : "LIMPIEZA";
  try {
    assertLimpieza(user, area);
    const productos = await prisma.cleaningProduct.findMany({ where: { category: { area } }, include: { category: { select: { name: true } } }, orderBy: [{ category: { order: "asc" } }, { name: "asc" }] });
    return NextResponse.json(productos.map((p) => ({ id: p.id, name: p.name, brand: p.brand, presentation: p.presentation, photoUrl: p.photoUrl, active: p.active, category: p.category.name })));
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}

export async function POST(req: Request) {
  // Alta: sólo compras/gerencia/admin
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos", details: parsed.error.flatten() }, { status: 400 });
  try {
    const cat = await prisma.cleaningCategory.findUnique({ where: { id: parsed.data.categoryId } });
    if (!cat) throw new HttpError(404, "Categoría no encontrada");
    if (!veArea(user, cat.area)) throw new HttpError(403, "Sin acceso a esa área de stock");
    assertGestionaStock(user, cat.area);
    const p = await prisma.cleaningProduct.create({ data: { ...parsed.data, brand: parsed.data.brand || null, presentation: parsed.data.presentation || null, photoUrl: parsed.data.photoUrl ?? null } });
    await auditar(prisma, { entity: "producto", entityId: p.id, action: "alta", summary: `Alta de producto: ${p.name} (${cat.name})`, after: p, userId: user.id });
    return NextResponse.json(p, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/productos]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
