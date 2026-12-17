// ENTREGABLE 3: Dashboard de Tesorería (Server Component)
// Consulta Prisma y agrupa facturas. La interactividad (tabs, modal de pago) vive en
// el client component DashboardTesoreria.

import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { DUE_ALERT_DAYS, PAYMENT_CONDITIONS, daysUntilDue } from "@/lib/workflow";
import {
  DashboardTesoreria,
  type InvoiceRow,
} from "@/components/tesoreria/DashboardTesoreria";

export const dynamic = "force-dynamic";

export default async function TesoreriaPage() {
  const user = await requirePermission("VER_TESORERIA");

  const since = new Date();
  since.setDate(since.getDate() - 60);

  // Todas las facturas; las saldadas hace más de 60 días se filtran abajo.
  const invoices = await prisma.invoice.findMany({
    include: {
      payments: { orderBy: { paymentDate: "asc" } },
      quote: { select: { supplier: true, advances: { select: { amount: true } } } },
      ticket: { include: { location: true } },
    },
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
  });

  const today = new Date();
  const rows: InvoiceRow[] = invoices.map((inv) => {
    const advancesAmount = inv.quote.advances.reduce((s, a) => s + a.amount.toNumber(), 0);
    const paidAmount = inv.payments.reduce((s, p) => s + p.amountPaid.toNumber(), 0) + advancesAmount;
    const balance = Math.max(0, inv.amount.toNumber() - paidAmount);
    const paid = balance <= 0.005;
    const last = inv.payments[inv.payments.length - 1];
    return {
    invoiceId: inv.id,
    kind: "invoice" as const,
    ticketId: inv.ticketId,
    invoiceNumber: inv.invoiceNumber,
    supplier: inv.quote.supplier,
    priority: inv.ticket.priority,
    location: inv.ticket.location.name,
    description: inv.ticket.description,
    amount: inv.amount.toNumber(),
    paidAmount,
    advancesAmount,
    balance,
    progress: inv.ticket.progress,
    type: inv.ticket.type,
    completed: inv.ticket.completedAt !== null,
    payments: inv.payments.map((p) => ({ id: p.id, amountPaid: p.amountPaid.toNumber(), paymentDate: p.paymentDate.toISOString(), receiptUrl: p.receiptUrl, reference: p.reference })),
    condition: inv.condition,
    conditionLabel: PAYMENT_CONDITIONS[inv.condition].label,
    dueDate: inv.dueDate.toISOString(),
    createdAt: inv.createdAt.toISOString(),
    daysLeft: daysUntilDue(inv.dueDate, today),
    paid,
    paymentDate: last?.paymentDate.toISOString() ?? null,
    fileUrl: inv.fileUrl,
    };
  }).filter((r) => !r.paid || (r.paymentDate && new Date(r.paymentDate) >= since));

  // Presupuestos aprobados que se pagan sin factura: aparecen como pendientes hasta completar el monto.
  const sinFactura = await prisma.quote.findMany({
    where: { status: "APROBADO", noInvoice: true, invoice: null },
    include: { advances: { orderBy: { paymentDate: "asc" } }, ticket: { include: { location: true } } },
    orderBy: { reviewedAt: "asc" },
  });
  for (const q of sinFactura) {
    const paidAmount = q.advances.reduce((s, a) => s + a.amount.toNumber(), 0);
    const balance = Math.max(0, q.amount.toNumber() - paidAmount);
    const paid = balance <= 0.005;
    const last = q.advances[q.advances.length - 1];
    if (paid && !(last && last.paymentDate >= since)) continue;
    const due = q.reviewedAt ?? q.createdAt;
    rows.push({
      invoiceId: q.id, kind: "quote", ticketId: q.ticketId, invoiceNumber: "Sin factura", supplier: q.supplier,
      priority: q.ticket.priority, location: q.ticket.location.name, description: q.ticket.description,
      amount: q.amount.toNumber(), paidAmount, advancesAmount: paidAmount, balance, progress: q.ticket.progress, type: q.ticket.type, completed: q.ticket.completedAt !== null,
      payments: q.advances.map((p) => ({ id: p.id, amountPaid: p.amount.toNumber(), paymentDate: p.paymentDate.toISOString(), receiptUrl: p.receiptUrl, reference: p.reference })),
      condition: "INMEDIATO", conditionLabel: "Sin factura", dueDate: due.toISOString(), createdAt: q.createdAt.toISOString(), daysLeft: daysUntilDue(due, today),
      paid, paymentDate: last?.paymentDate.toISOString() ?? null, fileUrl: q.fileUrl,
    });
  }
  rows.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const pending = rows.filter((r) => !r.paid);

  const groups = {
    // Alerta: vencidas o que vencen en <= 5 días (cualquier condición, incluida C/C)
    dueSoon: pending.filter((r) => r.daysLeft <= DUE_ALERT_DAYS),
    // Vista por condición: toda la cuenta corriente pendiente, venza cuando venza
    currentAccount: pending.filter((r) => r.condition === "CUENTA_CORRIENTE"),
    // Resto de pendientes a más de 5 días (para no perderlas de vista)
    upcoming: pending.filter(
      (r) => r.daysLeft > DUE_ALERT_DAYS && r.condition !== "CUENTA_CORRIENTE",
    ),
    paid: rows.filter((r) => r.paid),
  };

  return <DashboardTesoreria groups={groups} canPay={can(user, "REGISTRAR_PAGOS")} />;
}
