// PATCH /api/limpieza/pedidos/[id]/estado { status, delivered?: [{productId, quantity}] }
//  ENVIADO (la sede) · COMPRADO / ENTREGADO (compras) · BORRADOR (compras: devolver a la sede)
//  ENTREGADO genera los INGRESOS al inventario de la sede (una sola vez).
import { NextResponse } from "next/server";
import { z } from "zod";
import { CleaningOrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { avisarPedido } from "@/lib/notificaciones";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { assertLimpieza, assertSede, esCompras, labelMes, auditar, ESTADOS_PEDIDO } from "@/lib/limpieza";

const schema = z.object({
  status: z.nativeEnum(CleaningOrderStatus),
  delivered: z.array(z.object({ productId: z.string().uuid(), quantity: z.coerce.number().int().min(0) })).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  const d = parsed.data;
  try {
    const result = await prisma.$transaction(async (tx) => {
      const o = await tx.cleaningOrder.findUnique({ where: { id }, include: { items: true } });
      if (!o) throw new HttpError(404, "Pedido no encontrado");
      assertLimpieza(user, o.area);
      await assertSede(user, o.locationId);
      const compras = esCompras(user);
      await auditar(tx, { entity: "pedido", entityId: o.id, action: "estado", summary: `Pedido ${labelMes(o.month)}: ${ESTADOS_PEDIDO[o.status].label} → ${ESTADOS_PEDIDO[d.status].label}${d.status === "ENTREGADO" && d.delivered?.length ? " (cantidades ajustadas)" : ""}`, before: { status: o.status }, after: { status: d.status, delivered: d.delivered }, locationId: o.locationId, userId: user.id });
      if (d.status === "ENVIADO") {
        if (o.status !== "BORRADOR") throw new HttpError(409, "Sólo se envía un borrador");
        if (o.items.length === 0) throw new HttpError(400, "El pedido está vacío");
        return tx.cleaningOrder.update({ where: { id }, data: { status: "ENVIADO", sentAt: new Date() } });
      }
      if (!compras) throw new HttpError(403, "Sólo compras puede cambiar a ese estado");
      if (d.status === "BORRADOR") {
        if (o.status === "ENTREGADO") throw new HttpError(409, "Ya fue entregado");
        return tx.cleaningOrder.update({ where: { id }, data: { status: "BORRADOR" } });
      }
      if (d.status === "COMPRADO") {
        if (o.status === "ENTREGADO") throw new HttpError(409, "Ya fue entregado");
        return tx.cleaningOrder.update({ where: { id }, data: { status: "COMPRADO", purchasedAt: new Date(), sentAt: o.sentAt ?? new Date() } });
      }
      // ENTREGADO
      if (o.status === "ENTREGADO") throw new HttpError(409, "Ya fue entregado");
      const entregado = new Map(d.delivered?.map((x) => [x.productId, x.quantity]));
      for (const it of o.items) {
        const qty = entregado.has(it.productId) ? entregado.get(it.productId)! : it.quantity;
        await tx.cleaningOrderItem.update({ where: { id: it.id }, data: { delivered: qty } });
        if (qty > 0 && !o.stockApplied) {
          await tx.cleaningStock.upsert({
            where: { productId_locationId: { productId: it.productId, locationId: o.locationId } },
            create: { productId: it.productId, locationId: o.locationId, inventory: qty },
            update: { inventory: { increment: qty } },
          });
          await tx.cleaningMovement.create({ data: { productId: it.productId, locationId: o.locationId, type: "INGRESO", quantity: qty, userId: user.id, note: `Pedido ${labelMes(o.month)}` } });
        }
      }
      return tx.cleaningOrder.update({ where: { id }, data: { status: "ENTREGADO", deliveredAt: new Date(), purchasedAt: o.purchasedAt ?? new Date(), sentAt: o.sentAt ?? new Date(), stockApplied: true } });
    });
    if (d.status !== "BORRADOR") avisarPedido(result.id, d.status, user.id);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[limpieza/pedidos/estado]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
