// GET  /api/limpieza/categorias — lista
// POST /api/limpieza/categorias { name } — alta (VER_LIMPIEZA)
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { assertLimpieza, auditar, assertGestionaStock, esArea, type Area } from "@/lib/limpieza";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const a = new URL(req.url).searchParams.get("area");
  const area: Area = esArea(a) ? a : "LIMPIEZA";
  return NextResponse.json(await prisma.cleaningCategory.findMany({ where: { area }, orderBy: [{ order: "asc" }, { name: "asc" }] }));
}

export async function POST(req: Request) {
  // Alta: sólo compras/gerencia/admin
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = z.object({ name: z.string().trim().min(2).max(60), area: z.enum(["LIMPIEZA", "PAPELERIA"]).default("LIMPIEZA") }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Escribí el nombre de la categoría" }, { status: 400 });
  const area = parsed.data.area;
  try {
    assertLimpieza(user, area);
    assertGestionaStock(user, area);
    const exists = await prisma.cleaningCategory.findFirst({ where: { area, name: { equals: parsed.data.name, mode: "insensitive" } } });
    if (exists) throw new HttpError(409, "Esa categoría ya existe");
    const last = await prisma.cleaningCategory.findFirst({ where: { area, order: { lt: 99 } }, orderBy: { order: "desc" } });
    const c = await prisma.cleaningCategory.create({ data: { area, name: parsed.data.name, order: (last?.order ?? 0) + 1 } });
    await auditar(prisma, { entity: "categoria", entityId: c.id, action: "alta", summary: `Nueva categoría: ${c.name}`, after: c, userId: user.id });
    return NextResponse.json(c, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/categorias]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
