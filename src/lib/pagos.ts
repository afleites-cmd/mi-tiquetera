import type { Prisma } from "@/generated/prisma/client";
import { moveTicket } from "./tickets";
import type { SessionUser } from "./auth";

/** Tolerancia de centavos para considerar algo saldado. */
const EPS = 0.005;

type Dec = { toNumber(): number };

/** Pagado de una factura = pagos sobre la factura + adelantos sobre su presupuesto. */
export function saldoFactura(inv: { amount: Dec; payments: { amountPaid: Dec }[]; quote?: { advances: { amount: Dec }[] } | null }) {
  const pagos = inv.payments.reduce((s, p) => s + p.amountPaid.toNumber(), 0);
  const adelantos = inv.quote?.advances.reduce((s, a) => s + a.amount.toNumber(), 0) ?? 0;
  const pagado = pagos + adelantos;
  const saldo = Math.max(0, inv.amount.toNumber() - pagado);
  return { pagado, pagos, adelantos, saldo, saldada: saldo <= EPS };
}

/**
 * Saldo de un presupuesto aprobado: contra su factura si la tiene; si se paga sin factura,
 * contra el monto presupuestado (sólo adelantos/pagos a cuenta).
 */
export function saldoPresupuesto(q: { amount: Dec; noInvoice: boolean; advances: { amount: Dec }[]; invoice: { amount: Dec; payments: { amountPaid: Dec }[] } | null }) {
  if (q.invoice) return { ...saldoFactura({ ...q.invoice, quote: q }), facturado: true };
  const pagado = q.advances.reduce((s, a) => s + a.amount.toNumber(), 0);
  const saldo = Math.max(0, q.amount.toNumber() - pagado);
  return { pagado, pagos: 0, adelantos: pagado, saldo, saldada: q.noInvoice && saldo <= EPS, facturado: false };
}

/**
 * Tras registrar o anular un pago/adelanto, o marcar "sin factura": el ticket queda FINALIZADO
 * sólo cuando cada presupuesto aprobado tiene factura (o se paga sin factura) y está saldado;
 * si deja de cumplirse, vuelve a PENDIENTE_PAGO (o a AUTORIZADO si aún faltan facturas).
 */
export async function sincronizarEstadoPorPagos(
  tx: Prisma.TransactionClient,
  ticketId: string,
  user: SessionUser,
  comment: string,
) {
  const ticket = await tx.ticket.findUniqueOrThrow({
    where: { id: ticketId },
    include: { quotes: { where: { status: "APROBADO" }, include: { advances: true, invoice: { include: { payments: true } } } } },
  });
  const faltanFacturas = ticket.quotes.some((q) => !q.invoice && !q.noInvoice);
  const todoSaldado = ticket.quotes.length > 0 && !faltanFacturas && ticket.quotes.every((q) => saldoPresupuesto(q).saldada);

  if (todoSaldado && ticket.status !== "FINALIZADO") {
    await moveTicket(tx, ticket, "FINALIZADO", user, { comment });
  } else if (!todoSaldado && ticket.status === "FINALIZADO") {
    await moveTicket(tx, ticket, faltanFacturas ? "AUTORIZADO" : "PENDIENTE_PAGO", user, { systemMove: true, comment });
  } else if (!faltanFacturas && ticket.status === "AUTORIZADO") {
    await moveTicket(tx, ticket, "PENDIENTE_PAGO", user, { systemMove: true, comment });
  } else if (faltanFacturas && ticket.status === "PENDIENTE_PAGO") {
    await moveTicket(tx, ticket, "AUTORIZADO", user, { systemMove: true, comment });
  } else {
    await tx.statusHistory.create({ data: { ticketId, fromStatus: ticket.status, toStatus: ticket.status, userId: user.id, comment } });
  }
}
