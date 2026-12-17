"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fmtDate } from "@/lib/format";

export interface Etapa { id: string; title: string; doneAt: string | null; weight: number | null }

/** Checklist de etapas de una obra. El avance del ticket se calcula por etapas tildadas. */
export function EtapasObra({ ticketId, items, progress, canEdit }: { ticketId: string; items: Etapa[]; progress: number; canEdit: boolean }) {
  const router = useRouter();
  const [nueva, setNueva] = useState("");
  const [peso, setPeso] = useState("");
  const [editPeso, setEditPeso] = useState<{ id: string; v: string } | null>(null);
  const suma = items.reduce((s, i) => s + (i.weight ?? 0), 0);
  const sinPeso = items.filter((i) => i.weight == null).length;
  const pesoEfectivo = (it: Etapa) => (it.weight != null ? it.weight : sinPeso ? Math.max(0, 100 - suma) / sinPeso : 0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hechas = items.filter((i) => i.doneAt).length;

  async function call(method: "POST" | "PATCH" | "DELETE", body: object, key: string) {
    setBusy(key); setError(null);
    try {
      const res = await fetch(`/api/tickets/${ticketId}/etapas`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo guardar.");
      if (method === "POST") { setNueva(""); setPeso(""); }
      setEditPeso(null);
      router.refresh();
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Etapas de la obra</h2>
        <span className="text-sm text-gray-600">{hechas} de {items.length} terminadas · <strong>{progress}%</strong></span>
      </div>
      <div className="mb-4 h-2.5 overflow-hidden rounded-full bg-gray-200">
        <div className={`h-full rounded-full transition-all ${progress >= 100 ? "bg-emerald-500" : "bg-blue-500"}`} style={{ width: `${progress}%` }} />
      </div>
      {items.length === 0 && <p className="mb-3 text-sm text-gray-500">Todavía no hay etapas cargadas{canEdit ? ": agregá las partes de la obra para seguir el avance." : "."}</p>}
      <ol className="divide-y divide-gray-100">
        {items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-3 py-2 text-sm">
            <label className="flex flex-1 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={!!it.doneAt} disabled={!canEdit || busy === it.id} onChange={(e) => call("PATCH", { id: it.id, done: e.target.checked }, it.id)} className="h-5 w-5 rounded border-gray-300 text-emerald-600" />
              <span className={it.doneAt ? "text-gray-500 line-through" : "text-gray-800"}>{i + 1}. {it.title}</span>
              {it.doneAt && <span className="text-xs text-emerald-700">✓ {fmtDate(it.doneAt)}</span>}
            </label>
            {editPeso?.id === it.id ? (
              <form onSubmit={(e) => { e.preventDefault(); call("PATCH", { id: it.id, weight: editPeso.v ? Number(editPeso.v) : null }, it.id); }} className="flex items-center gap-1">
                <input autoFocus type="number" min={1} max={100} value={editPeso.v} onChange={(e) => setEditPeso({ id: it.id, v: e.target.value })} className="w-16 rounded-md border border-gray-300 px-2 py-1 text-xs" placeholder="%" />
                <button type="submit" className="rounded-md bg-gray-900 px-2 py-1 text-xs text-white">OK</button>
                <button type="button" onClick={() => setEditPeso(null)} className="text-xs text-gray-500">✕</button>
              </form>
            ) : (
              <button type="button" disabled={!canEdit} onClick={() => setEditPeso({ id: it.id, v: it.weight?.toString() ?? "" })} className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${it.weight != null ? "bg-indigo-50 text-indigo-700" : "bg-gray-100 text-gray-500"} ${canEdit ? "hover:ring-2 hover:ring-indigo-200" : ""}`} title={it.weight != null ? "Peso de esta etapa en la obra" : "Sin peso cargado: reparte el resto en partes iguales"}>
                {Math.round(pesoEfectivo(it))}%{it.weight == null && "*"}
              </button>
            )}
            {canEdit && (
              <button type="button" onClick={() => call("DELETE", { id: it.id }, it.id)} disabled={busy === it.id} className="text-xs text-gray-400 hover:text-red-600" title="Quitar etapa">✕</button>
            )}
          </li>
        ))}
      </ol>
      {canEdit && (
        <form onSubmit={(e) => { e.preventDefault(); if (nueva.trim()) call("POST", { title: nueva.trim(), weight: peso ? Number(peso) : null }, "new"); }} className="mt-3 flex gap-2">
          <input value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Nueva etapa (ej.: comprar la puerta)" className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          <input type="number" min={1} max={100} value={peso} onChange={(e) => setPeso(e.target.value)} placeholder="%" className="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm" aria-label="Porcentaje de la obra" />
          <button type="submit" disabled={busy === "new" || !nueva.trim()} className="rounded-lg bg-gray-900 px-3 py-2 text-sm text-white disabled:opacity-50">Agregar</button>
        </form>
      )}
      {items.length > 0 && (
        <p className={`mt-2 text-xs ${suma === 0 || suma === 100 ? "text-gray-500" : suma > 100 ? "text-red-700" : "text-amber-700"}`}>
          {suma === 0 ? "Sin porcentajes cargados: todas las etapas pesan igual (*)." : suma === 100 ? "Los porcentajes suman 100 %." : suma > 100 ? `Los porcentajes suman ${suma} %: revisalos.` : `Los porcentajes cargados suman ${suma} %; las etapas marcadas con * reparten el ${100 - suma} % restante.`}
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </section>
  );
}
