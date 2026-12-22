// POST /api/limpieza/movimientos { productId, locationId, type, quantity, note? }
//   INGRESO:   +inventario
//   A_USO:     inventario → en uso
//   TERMINADO: en uso → terminado (se descuenta de "en uso")
//   AJUSTE:    fija el inventario en `quantity` (corrección de conteo)
// DELETE /api/limpieza/movimientos { id } — anula un movimiento propio del día (o admin), revirtiendo el stock.
import { NextResponse } from "next/server";
import { z } from "zod";
import { CleaningMoveType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { isAdmin } from "@/lib/permissions";
import { assertLimpieza, assertSede, auditar, MOVIMIENTOS, assertGestionaStock, areaDeProducto } from "@/lib/limpieza";

const schema = z.object({
  productId: z.string().uuid(),
  locationId: z.string().uuid(),
  type: z.nativeEnum(CleaningMoveType),
  quantity: z.coerce.number().int().min(0).max(100000),
  note: z.string().trim().max(200).optional(),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos", details: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;
  if (d.type !== "AJUSTE" && d.quantity < 1) return NextResponse.json({ error: "La cantidad debe ser al menos 1" }, { status: 400 });

  try {
    const area = await areaDeProducto(d.productId);
    assertLimpieza(user, area);
    await assertSede(user, d.locationId);
    if (d.type === "INGRESO" || d.type === "AJUSTE") assertGestionaStock(user, area);
    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.cleaningProduct.findUnique({ where: { id: d.productId } });
      if (!product || !product.active) throw new HttpError(404, "Producto no encontrado o inactivo");
      const stock = await tx.cleaningStock.upsert({
        where: { productId_locationId: { productId: d.productId, locationId: d.locationId } },
        create: { productId: d.productId, locationId: d.locationId },
        update: {},
      });
      let inventory = stock.inventory, inUse = stock.inUse, qty = d.quantity;
      if (d.type === "INGRESO") inventory += qty;
      else if (d.type === "A_USO") {
        if (qty > inventory) throw new HttpError(400, `Sólo hay ${inventory} en inventario`);
        inventory -= qty; inUse += qty;
      } else if (d.type === "TERMINADO") {
        if (qty > inUse) throw new HttpError(400, `Sólo hay ${inUse} en uso`);
        inUse -= qty;
      } else {
        qty = d.quantity - inventory; // AJUSTE: guardamos la diferencia (puede ser negativa)
        inventory = d.quantity;
      }
      const updated = await tx.cleaningStock.update({ where: { id: stock.id }, data: { inventory, inUse } });
      const move = await tx.cleaningMovement.create({ data: { productId: d.productId, locationId: d.locationId, type: d.type, quantity: qty, note: d.note || null, userId: user.id } });
      return { stock: updated, move };
    });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/movimientos]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = z.object({ id: z.string().uuid() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  try {
    await prisma.$transaction(async (tx) => {
      const m = await tx.cleaningMovement.findUnique({ where: { id: parsed.data.id } });
      if (!m) throw new HttpError(404, "Movimiento no encontrado");
      assertLimpieza(user, await areaDeProducto(m.productId));
      const propioReciente = m.userId === user.id && Date.now() - m.createdAt.getTime() < 24 * 3600 * 1000;
      if (!propioReciente && !isAdmin(user)) throw new HttpError(403, "Sólo podés anular tus movimientos de las últimas 24 h");
      await assertSede(user, m.locationId);
      const stock = await tx.cleaningStock.findUniqueOrThrow({ where: { productId_locationId: { productId: m.productId, locationId: m.locationId } } });
      let { inventory, inUse } = stock;
      if (m.type === "INGRESO") inventory -= m.quantity;
      else if (m.type === "A_USO") { inventory += m.quantity; inUse -= m.quantity; }
      else if (m.type === "TERMINADO") inUse += m.quantity;
      else inventory -= m.quantity;
      if (inventory < 0 || inUse < 0) throw new HttpError(409, "No se puede anular: el stock quedaría en negativo (hubo movimientos posteriores)");
      await tx.cleaningStock.update({ where: { id: stock.id }, data: { inventory, inUse } });
      await tx.cleaningMovement.delete({ where: { id: m.id } });
      const prod = await tx.cleaningProduct.findUnique({ where: { id: m.productId } });
      await auditar(tx, { entity: "movimiento", entityId: m.id, action: "anulacion", summary: `Anulado: ${MOVIMIENTOS[m.type].label} de ${m.quantity} × ${prod?.name ?? "producto"}`, before: m, locationId: m.locationId, userId: user.id });
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/movimientos/delete]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
