// DELETE /api/payments/[id] — anula un pago registrado por error (REGISTRAR_PAGOS o admin).
// Si el ticket estaba FINALIZADO vuelve a PENDIENTE_PAGO.
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError, assertCan } from "@/lib/tickets";
import { isAdmin } from "@/lib/permissions";
import { deleteAttachment } from "@/lib/blob";
import { sincronizarEstadoPorPagos } from "@/lib/pagos";

const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;

  try {
    if (!isAdmin(user)) assertCan(user, "REGISTRAR_PAGOS");
    const receiptUrl = await prisma.$transaction(async (tx) => {
      const p = await tx.payment.findUnique({ where: { id }, include: { invoice: true } });
      if (!p) throw new HttpError(404, "Pago no encontrado");
      await tx.payment.delete({ where: { id } });
      await sincronizarEstadoPorPagos(tx, p.invoice.ticketId, user, `Pago anulado: ${ars(p.amountPaid.toNumber())} de factura ${p.invoice.invoiceNumber}`);
      return p.receiptUrl;
    });
    await deleteAttachment(receiptUrl);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[payments/delete]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
