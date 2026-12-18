// POST /api/limpieza/pedidos { month, locationId, items: [{productId, quantity}], note?, enviar? }
// Crea o actualiza el pedido del mes de una sede (reemplaza los renglones). Sólo en BORRADOR o ENVIADO.
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { assertLimpieza, assertSede, esCompras } from "@/lib/limpieza";

const schema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
  locationId: z.string().uuid(),
  items: z.array(z.object({ productId: z.string().uuid(), quantity: z.coerce.number().int().min(0).max(10000), note: z.string().trim().max(120).optional() })).max(300),
  note: z.string().trim().max(300).optional(),
  enviar: z.boolean().optional(),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos", details: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;
  try {
    assertLimpieza(user);
    await assertSede(user, d.locationId);
    const order = await prisma.$transaction(async (tx) => {
      const prev = await tx.cleaningOrder.findUnique({ where: { month_locationId: { month: d.month, locationId: d.locationId } } });
      if (prev && !["BORRADOR", "ENVIADO"].includes(prev.status) && !esCompras(user)) throw new HttpError(409, `El pedido ya está ${prev.status.toLowerCase()}: no se puede modificar`);
      if (prev?.status === "ENTREGADO") throw new HttpError(409, "El pedido ya fue entregado");
      const items = d.items.filter((i) => i.quantity > 0);
      const status = d.enviar ? "ENVIADO" : (prev?.status ?? "BORRADOR");
      const o = prev
        ? await tx.cleaningOrder.update({ where: { id: prev.id }, data: { note: d.note ?? prev.note, status, sentAt: d.enviar && !prev.sentAt ? new Date() : prev.sentAt } })
        : await tx.cleaningOrder.create({ data: { month: d.month, locationId: d.locationId, note: d.note, status, createdById: user.id, sentAt: d.enviar ? new Date() : null } });
      await tx.cleaningOrderItem.deleteMany({ where: { orderId: o.id } });
      if (items.length) await tx.cleaningOrderItem.createMany({ data: items.map((i) => ({ orderId: o.id, productId: i.productId, quantity: i.quantity, note: i.note || null })) });
      return tx.cleaningOrder.findUniqueOrThrow({ where: { id: o.id }, include: { items: true } });
    });
    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/pedidos]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
