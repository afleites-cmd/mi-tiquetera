// POST /api/limpieza/pedidos { month, locationId, items: [{productId, quantity}], note?, enviar? }
// Crea o actualiza el pedido del mes de una sede (reemplaza los renglones). Sólo en BORRADOR o ENVIADO.
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { avisarPedido } from "@/lib/notificaciones";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { assertLimpieza, assertSede, esCompras, auditar, labelMes, AREAS } from "@/lib/limpieza";

const schema = z.object({
  area: z.enum(["LIMPIEZA", "PAPELERIA"]).default("LIMPIEZA"),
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
    assertLimpieza(user, d.area);
    await assertSede(user, d.locationId);
    const order = await prisma.$transaction(async (tx) => {
      const prev = await tx.cleaningOrder.findUnique({ where: { area_month_locationId: { area: d.area, month: d.month, locationId: d.locationId } }, include: { items: true } });
      if (prev && !["BORRADOR", "ENVIADO"].includes(prev.status) && !esCompras(user)) throw new HttpError(409, `El pedido ya está ${prev.status.toLowerCase()}: no se puede modificar`);
      if (prev?.status === "ENTREGADO") throw new HttpError(409, "El pedido ya fue entregado");
      const items = d.items.filter((i) => i.quantity > 0);
      const status = d.enviar ? "ENVIADO" : (prev?.status ?? "BORRADOR");
      const o = prev
        ? await tx.cleaningOrder.update({ where: { id: prev.id }, data: { note: d.note ?? prev.note, status, sentAt: d.enviar && !prev.sentAt ? new Date() : prev.sentAt } })
        : await tx.cleaningOrder.create({ data: { area: d.area, month: d.month, locationId: d.locationId, note: d.note, status, createdById: user.id, sentAt: d.enviar ? new Date() : null } });
      await tx.cleaningOrderItem.deleteMany({ where: { orderId: o.id } });
      if (items.length) await tx.cleaningOrderItem.createMany({ data: items.map((i) => ({ orderId: o.id, productId: i.productId, quantity: i.quantity, note: i.note || null })) });
      // Auditoría: qué renglones cambiaron
      const antes = new Map(prev?.items.map((i) => [i.productId, i.quantity]) ?? []);
      const despues = new Map(items.map((i) => [i.productId, i.quantity]));
      const ids = [...new Set([...antes.keys(), ...despues.keys()])].filter((id) => (antes.get(id) ?? 0) !== (despues.get(id) ?? 0));
      if (ids.length || !prev || d.enviar) {
        const nombres = ids.length ? await tx.cleaningProduct.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } }) : [];
        const detalle = ids.map((id) => `${nombres.find((n) => n.id === id)?.name ?? id}: ${antes.get(id) ?? 0} → ${despues.get(id) ?? 0}`);
        await auditar(tx, {
          entity: "pedido", entityId: o.id, action: prev ? (d.enviar ? "estado" : "cambio") : "alta",
          summary: `${AREAS[d.area].pedido} ${labelMes(d.month)}${!prev ? " creado" : d.enviar ? " enviado a compras" : " modificado"}${detalle.length ? ` · ${detalle.slice(0, 8).join("; ")}${detalle.length > 8 ? ` y ${detalle.length - 8} más` : ""}` : ""}`,
          before: prev ? Object.fromEntries(antes) : undefined, after: Object.fromEntries(despues), locationId: d.locationId, userId: user.id,
        });
      }
      return tx.cleaningOrder.findUniqueOrThrow({ where: { id: o.id }, include: { items: true } });
    });
    if (d.enviar) avisarPedido(order.id, "ENVIADO", user.id);
    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/pedidos]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
