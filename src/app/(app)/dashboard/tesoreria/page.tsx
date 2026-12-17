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
      quote: { select: { supplier: true } },
      ticket: { include: { location: true } },
    },
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
  });

  const today = new Date();
  const rows: InvoiceRow[] = invoices.map((inv) => {
    const paidAmount = inv.payments.reduce((s, p) => s + p.amountPaid.toNumber(), 0);
    const balance = Math.max(0, inv.amount.toNumber() - paidAmount);
    const paid = balance <= 0.005;
    const last = inv.payments[inv.payments.length - 1];
    return {
    invoiceId: inv.id,
    ticketId: inv.ticketId,
    invoiceNumber: inv.invoiceNumber,
    supplier: inv.quote.supplier,
    priority: inv.ticket.priority,
    location: inv.ticket.location.name,
    description: inv.ticket.description,
    amount: inv.amount.toNumber(),
    paidAmount,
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
