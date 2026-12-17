// POST /api/invoices/[id]/payment — registra un pago (total o parcial) con comprobante.
// Permiso REGISTRAR_PAGOS. Se puede pagar desde que la obra está autorizada (AUTORIZADO
// o PENDIENTE_PAGO). Cuando todas las facturas del ticket quedan saldadas → FINALIZADO.
// Para anular un pago: DELETE /api/payments/[id].

import { NextResponse } from "next/server";
import { z } from "zod";
import { PaymentMethod, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError, assertCan } from "@/lib/tickets";
import { saldoFactura, sincronizarEstadoPorPagos } from "@/lib/pagos";

const schema = z.object({
  amountPaid: z.coerce.number().positive().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  reference: z.string().trim().max(100).optional(),
  receiptUrl: z.string().min(1),
});

const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id: invoiceId } = await params;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Body inválido", details: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  try {
    assertCan(user, "REGISTRAR_PAGOS");

    const payment = await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findUnique({
        where: { id: invoiceId },
        include: { ticket: true, payments: true, quote: { include: { advances: true } } },
      });
      if (!invoice) throw new HttpError(404, "Factura no encontrada");
      const { saldo, saldada } = saldoFactura(invoice);
      if (saldada) throw new HttpError(409, "La factura ya está saldada");
      if (!["AUTORIZADO", "PENDIENTE_PAGO"].includes(invoice.ticket.status)) {
        throw new HttpError(409, `El ticket no está en obra ni pendiente de pago (${invoice.ticket.status})`);
      }
      const monto = data.amountPaid ?? saldo;
      if (monto > saldo + 0.005) throw new HttpError(400, `El monto supera el saldo de la factura (${ars(saldo)})`);

      const created = await tx.payment.create({
        data: {
          invoiceId,
          amountPaid: new Prisma.Decimal(monto.toFixed(2)),
          paymentMethod: data.paymentMethod,
          reference: data.reference,
          receiptUrl: data.receiptUrl,
          registeredById: user.id,
        },
      });

      const restante = saldo - monto;
      await sincronizarEstadoPorPagos(
        tx,
        invoice.ticketId,
        user,
        restante <= 0.005
          ? `Pago registrado: factura ${invoice.invoiceNumber} saldada (${ars(monto)})`
          : `Pago parcial de ${ars(monto)} para factura ${invoice.invoiceNumber} (resta ${ars(restante)})`,
      );
      return created;
    });

    return NextResponse.json(payment, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[invoices/payment]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
