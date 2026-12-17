"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdvanceKind, PaymentMethod } from "@/generated/prisma/enums";
import { uploadFile } from "@/lib/upload-client";
import { AdjuntoInput } from "@/components/ui/AdjuntoInput";
import { BotonEliminar } from "@/components/ui/BotonEliminar";
import { fmtDate } from "@/lib/format";

export interface AdelantoRow { id: string; kind: AdvanceKind; amount: number; percent: number | null; weeklyAmount: number | null; weeks: number | null; paymentDate: string; reference: string | null; receiptUrl: string | null }
export interface QuoteConAdelantos { id: string; supplier: string; amount: number; invoiceAmount: number | null; noInvoice: boolean; pagosFactura: number; advances: AdelantoRow[] }

const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
const PCTS = [10, 20, 30, 40, 50];
const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "TRANSFERENCIA", label: "Transferencia" }, { value: "CHEQUE", label: "Cheque" }, { value: "EFECTIVO", label: "Efectivo" }, { value: "TARJETA", label: "Tarjeta" }, { value: "OTRO", label: "Otro" },
];

function describir(a: AdelantoRow) {
  if (a.kind === "PORCENTAJE") return `${a.percent}% del presupuesto`;
  if (a.kind === "SEMANAL") return `${a.weeks} sem. × ${ars(a.weeklyAmount ?? 0)}`;
  return "monto manual";
}

/** Adelantos al proveedor por presupuesto aprobado: monto manual, valor semanal o porcentaje. */
export function SeccionAdelantos({ quotes, canPay }: { quotes: QuoteConAdelantos[]; canPay: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [kind, setKind] = useState<AdvanceKind>("PORCENTAJE");
  const [percent, setPercent] = useState(30);
  const [amount, setAmount] = useState("");
  const [weekly, setWeekly] = useState("");
  const [weeks, setWeeks] = useState("1");
  const [method, setMethod] = useState<PaymentMethod>("TRANSFERENCIA");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = quotes.reduce((s, q) => s + q.advances.reduce((a, x) => a + x.amount, 0), 0);
  if (quotes.length === 0) return null;

  function calculado(q: QuoteConAdelantos) {
    if (kind === "PORCENTAJE") return Math.round(q.amount * percent) / 100;
    if (kind === "SEMANAL") return (Number(weekly) || 0) * (Number(weeks) || 0);
    return Number(amount) || 0;
  }

  async function submit(q: QuoteConAdelantos) {
    setError(null); setBusy(true);
    try {
      const receiptUrl = receipt ? await uploadFile(receipt) : undefined;
      const res = await fetch(`/api/quotes/${q.id}/advances`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, percent: kind === "PORCENTAJE" ? percent : undefined, amount: kind === "MONTO" ? Number(amount) : undefined, weeklyAmount: kind === "SEMANAL" ? Number(weekly) : undefined, weeks: kind === "SEMANAL" ? Number(weeks) : undefined, paymentMethod: method, reference: reference || undefined, receiptUrl }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo registrar el adelanto.");
      setOpen(null); setAmount(""); setWeekly(""); setReference(""); setReceipt(null);
      router.refresh();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";
  const chip = (on: boolean) => `rounded-lg border px-3 py-1.5 text-sm ${on ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white hover:bg-gray-50"}`;

  return (
    <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Adelantos / pagos a cuenta</h2>
        {total > 0 && <span className="text-sm text-gray-600">Total adelantado: <strong>{ars(total)}</strong></span>}
      </div>
      <p className="text-xs text-gray-500">Pagos sobre el presupuesto aprobado. Si hay factura, se descuentan de su saldo; si el trabajo se paga sin factura, acá se registran todos los pagos.</p>
      <ul className="divide-y divide-gray-100">
        {quotes.map((q) => {
          const adelantado = q.advances.reduce((s, a) => s + a.amount, 0);
          const base = q.invoiceAmount ?? q.amount;
          const resta = Math.max(0, base - adelantado - q.pagosFactura);
          const calc = calculado(q);
          return (
            <li key={q.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <span className="font-medium">{q.supplier}</span>
                  {q.noInvoice && <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-gray-700">Sin factura</span>}
                  <span className="ml-2 text-xs text-gray-500">presupuesto {ars(q.amount)} · pagado {ars(adelantado)} · resta {ars(resta)}</span>
                </div>
                {canPay && resta > 0.005 && (
                  <button onClick={() => { setOpen(open === q.id ? null : q.id); setError(null); }} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                    {open === q.id ? "Cerrar" : q.noInvoice ? "Registrar pago" : "Registrar adelanto"}
                  </button>
                )}
              </div>
              {q.advances.length > 0 && (
                <ul className="mt-2 space-y-1 pl-4 text-xs text-gray-600">
                  {q.advances.map((a, i) => (
                    <li key={a.id} className="flex flex-wrap items-center gap-2">
                      <span>{q.noInvoice ? "Pago" : "Adelanto"} {i + 1}: <strong>{ars(a.amount)}</strong> el {fmtDate(a.paymentDate)} · {describir(a)}{a.reference && <> · ref. {a.reference}</>}</span>
                      {a.receiptUrl && <a href={a.receiptUrl} target="_blank" rel="noreferrer" className="text-emerald-700 hover:underline">comprobante</a>}
                      {canPay && <BotonEliminar url={`/api/advances/${a.id}`} label="Anular" confirm={`¿Anular el adelanto de ${ars(a.amount)}?`} className="px-2 py-0.5" />}
                    </li>
                  ))}
                </ul>
              )}
              {open === q.id && (
                <form onSubmit={(e) => { e.preventDefault(); submit(q); }} className="mt-4 space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setKind("PORCENTAJE")} className={chip(kind === "PORCENTAJE")}>Porcentaje</button>
                    <button type="button" onClick={() => setKind("SEMANAL")} className={chip(kind === "SEMANAL")}>Valor semanal</button>
                    <button type="button" onClick={() => setKind("MONTO")} className={chip(kind === "MONTO")}>Monto manual</button>
                  </div>
                  {kind === "PORCENTAJE" && (
                    <div className="flex flex-wrap items-center gap-2">
                      {PCTS.map((p) => <button key={p} type="button" onClick={() => setPercent(p)} className={chip(percent === p)}>{p}%</button>)}
                      <span className="text-sm text-gray-600">de {ars(q.amount)}</span>
                    </div>
                  )}
                  {kind === "SEMANAL" && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Valor por semana</span><input type="number" step="0.01" min="0.01" value={weekly} onChange={(e) => setWeekly(e.target.value)} className={input} required /></label>
                      <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Cantidad de semanas</span><input type="number" step="1" min="1" value={weeks} onChange={(e) => setWeeks(e.target.value)} className={input} required /></label>
                    </div>
                  )}
                  {kind === "MONTO" && (
                    <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Monto</span><input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={input} required /></label>
                  )}
                  <p className="text-sm">{q.noInvoice ? "Pago" : "Adelanto"}: <strong>{ars(calc)}</strong>{calc > resta + 0.005 && <span className="ml-2 text-red-700">supera lo que falta pagar ({ars(resta)})</span>}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Medio de pago</span><select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className={input}>{METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></label>
                    <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Referencia (opcional)</span><input value={reference} onChange={(e) => setReference(e.target.value)} className={input} placeholder="Nro. de transferencia / cheque" /></label>
                  </div>
                  <AdjuntoInput label="Comprobante (opcional)" value={receipt} onChange={setReceipt} />
                  {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                  <div className="flex justify-end">
                    <button type="submit" disabled={busy || calc <= 0 || calc > resta + 0.005} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">{busy ? "Guardando…" : q.noInvoice ? "Confirmar pago" : "Confirmar adelanto"}</button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
