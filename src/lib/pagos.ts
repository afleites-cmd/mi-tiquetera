import type { Prisma } from "@/generated/prisma/client";
import { moveTicket } from "./tickets";
import type { SessionUser } from "./auth";

/** Tolerancia de centavos para considerar una factura saldada. */
const EPS = 0.005;

export function saldoFactura(inv: { amount: { toNumber(): number }; payments: { amountPaid: { toNumber(): number } }[] }) {
  const pagado = inv.payments.reduce((s, p) => s + p.amountPaid.toNumber(), 0);
  const saldo = Math.max(0, inv.amount.toNumber() - pagado);
  return { pagado, saldo, saldada: saldo <= EPS };
}

/**
 * Tras registrar o anular un pago: el ticket queda FINALIZADO sólo cuando todos los
 * presupuestos aprobados tienen factura y todas las facturas están saldadas; si deja de
 * cumplirse, vuelve a PENDIENTE_PAGO (o se queda en AUTORIZADO si aún faltan facturas).
 */
export async function sincronizarEstadoPorPagos(
  tx: Prisma.TransactionClient,
  ticketId: string,
  user: SessionUser,
  comment: string,
) {
  const ticket = await tx.ticket.findUniqueOrThrow({
    where: { id: ticketId },
    include: { quotes: { where: { status: "APROBADO" }, include: { invoice: { include: { payments: true } } } } },
  });
  const faltanFacturas = ticket.quotes.some((q) => !q.invoice);
  const todoSaldado = !faltanFacturas && ticket.quotes.every((q) => q.invoice && saldoFactura(q.invoice).saldada);

  if (todoSaldado && ticket.status !== "FINALIZADO") {
    await moveTicket(tx, ticket, "FINALIZADO", user, { comment });
  } else if (!todoSaldado && ticket.status === "FINALIZADO") {
    await moveTicket(tx, ticket, faltanFacturas ? "AUTORIZADO" : "PENDIENTE_PAGO", user, { systemMove: true, comment });
  } else {
    await tx.statusHistory.create({ data: { ticketId, fromStatus: ticket.status, toStatus: ticket.status, userId: user.id, comment } });
  }
}
