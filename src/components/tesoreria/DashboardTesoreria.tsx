"use client";

import { useState } from "react";
import type { PaymentCondition, Priority, TicketType } from "@/generated/prisma/enums";
import { TipoBadge } from "@/components/tickets/TipoBadge";
import { ModalRegistrarPago } from "./ModalRegistrarPago";
import { BotonEliminar } from "@/components/ui/BotonEliminar";
import { SemaforoBadge } from "@/components/tickets/Semaforo";
import { fmtDate } from "@/lib/format";

export interface InvoiceRow {
  /** invoice: factura cargada · quote: presupuesto que se paga sin factura (invoiceId es el id del presupuesto). */
  kind: "invoice" | "quote";
  invoiceId: string;
  ticketId: string;
  invoiceNumber: string;
  supplier: string;
  priority: Priority;
  location: string;
  description: string;
  amount: number;
  paidAmount: number;
  advancesAmount: number;
  balance: number;
  progress: number;
  type: TicketType;
  completed: boolean;
  payments: { id: string; amountPaid: number; paymentDate: string; receiptUrl: string | null; reference: string | null }[];
  condition: PaymentCondition;
  conditionLabel: string;
  dueDate: string;
  createdAt: string;
  daysLeft: number;
  paid: boolean;
  paymentDate: string | null;
  fileUrl: string;
}

export interface InvoiceGroups {
  dueSoon: InvoiceRow[];
  currentAccount: InvoiceRow[];
  upcoming: InvoiceRow[];
  paid: InvoiceRow[];
}

const ars = (n: number) =>
  n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
/** Los KPI de pendientes muestran el saldo a pagar; el de pagadas, lo pagado. */
const sum = (rows: InvoiceRow[]) => rows.reduce((s, r) => s + (r.paid ? r.paidAmount : r.balance), 0);

function Avance({ row }: { row: InvoiceRow }) {
  if (row.completed) return <span className="text-xs font-semibold text-emerald-700">✓ Realizado</span>;
  if (row.type !== "OBRA") return <span className="text-xs text-gray-500">En curso</span>;
  return (
    <div className="flex items-center gap-2" title={`Avance de obra ${row.progress}%`}>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-blue-500" style={{ width: `${row.progress}%` }} /></div>
      <span className="text-xs font-semibold tabular-nums text-blue-700">{row.progress}%</span>
    </div>
  );
}

function DueBadge({ days }: { days: number }) {
  const cls =
    days < 0
      ? "bg-red-100 text-red-700"
      : days <= 2
        ? "bg-orange-100 text-orange-700"
        : days <= 5
          ? "bg-amber-100 text-amber-700"
          : "bg-gray-100 text-gray-600";
  const txt =
    days < 0 ? `Vencida hace ${-days} d` : days === 0 ? "Vence hoy" : `En ${days} d`;
  return (
    <span className={`whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${cls}`}>{txt}</span>
  );
}

function ConditionBadge({ row }: { row: InvoiceRow }) {
  const cls =
    row.kind === "quote"
      ? "bg-gray-200 text-gray-700"
      : row.condition === "INMEDIATO"
      ? "bg-red-100 text-red-700"
      : row.condition === "CUENTA_CORRIENTE"
        ? "bg-purple-100 text-purple-700"
        : "bg-amber-100 text-amber-700";
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${cls}`}>
      {row.conditionLabel}
    </span>
  );
}

function Kpi({ title, rows, tone }: { title: string; rows: InvoiceRow[]; tone: string }) {
  return (
    <div className={`rounded-xl border p-4 ${tone}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{title}</p>
      <p className="mt-1 text-2xl font-bold">{rows.length}</p>
      <p className="text-sm opacity-80">{ars(sum(rows))}</p>
    </div>
  );
}

const TABS: { key: keyof InvoiceGroups; label: string }[] = [
  { key: "dueSoon", label: "Vencen en 5 días" },
  { key: "currentAccount", label: "Cuenta Corriente" },
  { key: "upcoming", label: "Próximas" },
  { key: "paid", label: "Pagadas" },
];

export function DashboardTesoreria({ groups, canPay }: { groups: InvoiceGroups; canPay: boolean }) {
  const [tab, setTab] = useState<keyof InvoiceGroups>("dueSoon");
  const [selected, setSelected] = useState<InvoiceRow | null>(null);
  const rows = groups[tab];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">Panel de Tesorería y Vencimientos</h1>
        <p className="mb-6 text-gray-600">
          Gestión de pagos pendientes, facturas y liquidación de cuentas corrientes.
        </p>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi title="Vencen en 5 días" rows={groups.dueSoon} tone="border-red-200 bg-red-50 text-red-900" />
          <Kpi title="Cuenta Corriente" rows={groups.currentAccount} tone="border-purple-200 bg-purple-50 text-purple-900" />
          <Kpi title="Próximas" rows={groups.upcoming} tone="border-gray-200 bg-white text-gray-900" />
          <Kpi title="Pagadas (60 d)" rows={groups.paid} tone="border-emerald-200 bg-emerald-50 text-emerald-900" />
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.key
                  ? "bg-blue-600 text-white shadow-md"
                  : "border bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t.label} ({groups[t.key].length})
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-gray-200 bg-gray-100 text-xs font-semibold uppercase text-gray-600">
              <tr>
                <th className="p-4">N° Factura</th>
                <th className="p-4">Proveedor / Sede</th>
                <th className="p-4">Condición</th>
                <th className="p-4">{tab === "paid" ? "Pagada el" : "Vencimiento"}</th>
                <th className="p-4">Avance</th>
                <th className="p-4 text-right">{tab === "paid" ? "Monto" : "Monto / Saldo"}</th>
                <th className="p-4 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-gray-400">
                    Nada pendiente en este grupo.
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr key={r.invoiceId} className="hover:bg-gray-50">
                  <td className="p-4 font-mono font-medium text-gray-900">
                    <a href={r.fileUrl} target="_blank" rel="noreferrer" className="hover:underline" title={r.kind === "quote" ? "Ver presupuesto" : "Ver factura"}>
                      {r.invoiceNumber}
                    </a>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 font-medium">
                      {r.supplier}
                      <TipoBadge type={r.type} size="xs" />
                      {r.priority === "ROJO" && <SemaforoBadge priority="ROJO" />}
                    </div>
                    <div className="text-xs text-gray-500">
                      {r.location} · <span className="truncate">{r.description}</span> · cargada {fmtDate(r.createdAt)}
                    </div>
                  </td>
                  <td className="p-4"><ConditionBadge row={r} /></td>
                  <td className="p-4">
                    {tab === "paid" ? (
                      fmtDate(r.paymentDate)
                    ) : (
                      <div className="flex items-center gap-2">
                        <span>{fmtDate(r.dueDate)}</span>
                        <DueBadge days={r.daysLeft} />
                      </div>
                    )}
                  </td>
                  <td className="p-4"><Avance row={r} /></td>
                  <td className="p-4 text-right tabular-nums">
                    <div className="font-bold text-gray-900">{ars(r.amount)}</div>
                    {!r.paid && r.paidAmount > 0 && (
                      <div className="text-xs text-amber-700">pagado {ars(r.paidAmount)}{r.advancesAmount > 0 && <> (adelantos {ars(r.advancesAmount)})</>} · <strong>resta {ars(r.balance)}</strong></div>
                    )}
                    {r.paid && r.payments.length > 1 && <div className="text-xs text-gray-500">en {r.payments.length} pagos</div>}
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      {!r.paid && (canPay ? (
                        <button
                          onClick={() => setSelected(r)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                          {r.paidAmount > 0 ? "Registrar otro pago" : "Pagar y Adjuntar"}
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">Pendiente</span>
                      ))}
                      {r.payments.map((p) => (
                        <div key={p.id} className="flex items-center gap-2 text-xs">
                          {p.receiptUrl ? (
                            <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="font-semibold text-emerald-700 hover:underline">{ars(p.amountPaid)} · {fmtDate(p.paymentDate)}</a>
                          ) : (
                            <span className="font-semibold text-emerald-700">{ars(p.amountPaid)} · {fmtDate(p.paymentDate)}</span>
                          )}
                          {canPay && <BotonEliminar url={r.kind === "quote" ? `/api/advances/${p.id}` : `/api/payments/${p.id}`} label="Anular" confirm={`¿Anular el pago de ${ars(p.amountPaid)}?`} className="px-2 py-0.5" />}
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && <ModalRegistrarPago invoice={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
