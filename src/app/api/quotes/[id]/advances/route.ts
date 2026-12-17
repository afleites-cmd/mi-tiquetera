// POST /api/quotes/[id]/advances — registra un adelanto al proveedor sobre un presupuesto
// aprobado (REGISTRAR_PAGOS). kind: MONTO (monto manual) | SEMANAL (valor × semanas) |
// PORCENTAJE (10–50 % del presupuesto). No puede superar lo que falta pagar del presupuesto.
import { NextResponse } from "next/server";
import { z } from "zod";
import { AdvanceKind, PaymentMethod, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError, assertCan } from "@/lib/tickets";
import { sincronizarEstadoPorPagos } from "@/lib/pagos";

const schema = z.object({
  kind: z.nativeEnum(AdvanceKind),
  amount: z.coerce.number().positive().optional(),
  percent: z.coerce.number().int().min(1).max(100).optional(),
  weeklyAmount: z.coerce.number().positive().optional(),
  weeks: z.coerce.number().int().min(1).max(104).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).default("TRANSFERENCIA"),
  reference: z.string().trim().max(100).optional(),
  receiptUrl: z.string().min(1).optional(),
});

const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id: quoteId } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos", details: parsed.error.flatten() }, { status: 400 });
  const d = parsed.data;

  try {
    assertCan(user, "REGISTRAR_PAGOS");
    const adv = await prisma.$transaction(async (tx) => {
      const q = await tx.quote.findUnique({ where: { id: quoteId }, include: { ticket: true, advances: true, invoice: { include: { payments: true } } } });
      if (!q) throw new HttpError(404, "Presupuesto no encontrado");
      if (q.status !== "APROBADO") throw new HttpError(409, "Sólo se adelanta sobre presupuestos aprobados");
      if (!["AUTORIZADO", "PENDIENTE_PAGO"].includes(q.ticket.status)) throw new HttpError(409, `El ticket no está en obra ni pendiente de pago (${q.ticket.status})`);

      const presupuesto = q.amount.toNumber();
      let amount: number;
      if (d.kind === "PORCENTAJE") {
        if (!d.percent) throw new HttpError(400, "Indicá el porcentaje");
        amount = Math.round(presupuesto * d.percent) / 100;
      } else if (d.kind === "SEMANAL") {
        if (!d.weeklyAmount || !d.weeks) throw new HttpError(400, "Indicá el valor semanal y la cantidad de semanas");
        amount = Math.round(d.weeklyAmount * d.weeks * 100) / 100;
      } else {
        if (!d.amount) throw new HttpError(400, "Indicá el monto");
        amount = Math.round(d.amount * 100) / 100;
      }

      const yaPagado = q.advances.reduce((s, a) => s + a.amount.toNumber(), 0) + (q.invoice?.payments.reduce((s, p) => s + p.amountPaid.toNumber(), 0) ?? 0);
      const tope = (q.invoice ? q.invoice.amount.toNumber() : presupuesto) - yaPagado;
      if (amount > tope + 0.005) throw new HttpError(400, `El adelanto supera lo que falta pagar (${ars(Math.max(0, tope))})`);

      const created = await tx.advance.create({
        data: {
          quoteId, kind: d.kind, amount: new Prisma.Decimal(amount.toFixed(2)),
          percent: d.kind === "PORCENTAJE" ? d.percent : null,
          weeklyAmount: d.kind === "SEMANAL" ? new Prisma.Decimal(d.weeklyAmount!.toFixed(2)) : null,
          weeks: d.kind === "SEMANAL" ? d.weeks : null,
          paymentMethod: d.paymentMethod, reference: d.reference, receiptUrl: d.receiptUrl, registeredById: user.id,
        },
      });
      const detalle = d.kind === "PORCENTAJE" ? ` (${d.percent}% del presupuesto)` : d.kind === "SEMANAL" ? ` (${d.weeks} sem. × ${ars(d.weeklyAmount!)})` : "";
      await sincronizarEstadoPorPagos(tx, q.ticketId, user, `${q.noInvoice ? "Pago sin factura" : "Adelanto"} de ${ars(amount)} a ${q.supplier}${detalle}`);
      return created;
    });
    return NextResponse.json(adv, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[advances]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
