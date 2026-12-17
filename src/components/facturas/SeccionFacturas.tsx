"use client";

import { useState } from "react";
import FormularioCargaFactura from "./FormularioCargaFactura";
import { fmtDate, diasEntre, fmtDias } from "@/lib/format";
import { BotonEliminar } from "@/components/ui/BotonEliminar";
import { useRouter } from "next/navigation";

interface ApprovedQuote {
  id: string;
  supplier: string;
  amount: number;
  coversLabor: boolean;
  coversMaterials: boolean;
  noInvoice: boolean;
  advancesAmount: number;
  canToggleNoInvoice: boolean;
  invoice: {
    id: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    fileUrl: string;
    paidAmount: number;
    advancesAmount: number;
    payments: { id: string; amountPaid: number; paymentDate: string; receiptUrl: string; reference: string | null }[];
    canDelete: boolean;
    canVoidPayment: boolean;
    createdAt: string;
  } | null;
}

const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

/** Por cada presupuesto aprobado: su factura (o el botón para cargarla). */
export function SeccionFacturas({ quotes, canInvoice }: { quotes: ApprovedQuote[]; canInvoice: boolean }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const router = useRouter();

  async function toggleNoInvoice(q: ApprovedQuote) {
    setBusy(q.id);
    try {
      await fetch(`/api/quotes/${q.id}/sin-factura`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ noInvoice: !q.noInvoice }) });
      router.refresh();
    } finally { setBusy(null); }
  }

  return (
    <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Facturas</h2>
      <ul className="divide-y divide-gray-100">
        {quotes.map((q) => (
          <li key={q.id} className="py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-medium">{q.supplier}</span>
                <span className="ml-2 text-xs text-gray-500">
                  {[q.coversLabor && "Mano de obra", q.coversMaterials && "Materiales"].filter(Boolean).join(" + ")} · presupuestado {ars(q.amount)}
                </span>
              </div>
              {q.invoice ? (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <a href={q.invoice.fileUrl} target="_blank" rel="noreferrer" className="font-mono text-blue-700 hover:underline">{q.invoice.invoiceNumber}</a>
                  <span className="font-semibold">{ars(q.invoice.amount)}</span>
                  <span className="text-gray-500">cargada {fmtDate(q.invoice.createdAt)} · vence {fmtDate(q.invoice.dueDate)}</span>
                  {(() => {
                    const saldo = q.invoice.amount - q.invoice.paidAmount;
                    const saldada = saldo <= 0.005;
                    const ult = q.invoice.payments[q.invoice.payments.length - 1];
                    return (
                      <>
                        {saldada && ult && (
                          <span className="text-gray-500">saldada {fmtDate(ult.paymentDate)} ({fmtDias(diasEntre(q.invoice.createdAt, ult.paymentDate))} desde la carga)</span>
                        )}
                        {!saldada && new Date(q.invoice.dueDate).getTime() < Date.now() && (
                          <span className="font-semibold text-red-700">vencida hace {fmtDias(diasEntre(q.invoice.dueDate))}</span>
                        )}
                        {saldada ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">Pagada</span>
                        ) : q.invoice.paidAmount > 0 ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Pago parcial · pagado {ars(q.invoice.paidAmount)}{q.invoice.advancesAmount > 0 && <> (incl. adelantos {ars(q.invoice.advancesAmount)})</>} · resta {ars(saldo)}</span>
                        ) : (
                          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-700">Pendiente de pago</span>
                        )}
                      </>
                    );
                  })()}
                  {q.invoice.canDelete && (
                    <BotonEliminar url={`/api/invoices/${q.invoice.id}`} confirm={`¿Eliminar la factura ${q.invoice.invoiceNumber}?`} className="border-gray-300 text-gray-600 hover:bg-gray-50" />
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {q.noInvoice ? (
                    <>
                      <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-semibold text-gray-700">Se paga sin factura</span>
                      <span className="text-xs text-gray-500">
                        {q.advancesAmount >= q.amount - 0.005 ? "Pagado completo" : q.advancesAmount > 0 ? `pagado ${ars(q.advancesAmount)} · resta ${ars(q.amount - q.advancesAmount)}` : "los pagos se registran en “Adelantos / pagos a cuenta”"}
                      </span>
                      {q.canToggleNoInvoice && <button onClick={() => toggleNoInvoice(q)} disabled={busy === q.id} className="text-xs text-gray-500 underline disabled:opacity-50">tendrá factura</button>}
                    </>
                  ) : (
                    <>
                      {canInvoice && (
                        <button onClick={() => setLoading(loading === q.id ? null : q.id)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                          {loading === q.id ? "Cerrar" : "Cargar factura"}
                        </button>
                      )}
                      {q.canToggleNoInvoice ? (
                        <button onClick={() => toggleNoInvoice(q)} disabled={busy === q.id} className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">Se paga sin factura</button>
                      ) : !canInvoice && <span className="text-xs text-gray-400">Sin factura aún</span>}
                    </>
                  )}
                </div>
              )}
            </div>
            {q.invoice && q.invoice.payments.length > 0 && (
              <ul className="mt-2 space-y-1 pl-4 text-xs text-gray-600">
                {q.invoice.payments.map((p, i) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-2">
                    <span>Pago {i + 1}: <strong>{ars(p.amountPaid)}</strong> el {fmtDate(p.paymentDate)}{p.reference && <> · ref. {p.reference}</>}</span>
                    <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="text-emerald-700 hover:underline">comprobante</a>
                    {q.invoice!.canVoidPayment && (
                      <BotonEliminar url={`/api/payments/${p.id}`} label="Anular" confirm={`¿Anular el pago de ${ars(p.amountPaid)}?`} className="px-2 py-0.5" />
                    )}
                  </li>
                ))}
              </ul>
            )}
            {loading === q.id && (
              <div className="mt-4">
                <FormularioCargaFactura quote={q} onSuccess={() => setLoading(null)} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
