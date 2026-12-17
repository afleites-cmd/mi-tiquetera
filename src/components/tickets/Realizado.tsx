"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fmtDate, fmtDateOnly } from "@/lib/format";

/** "¿Realizado?" de la planilla: marcar/desmarcar y fecha estimada. */
export function Realizado({
  ticketId,
  completedAt,
  estimatedEndDate,
  canEdit,
}: {
  ticketId: string;
  completedAt: string | null;
  estimatedEndDate: string | null;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [eta, setEta] = useState(estimatedEndDate ? estimatedEndDate.slice(0, 10) : "");
  const [editEta, setEditEta] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch(`/api/tickets/${ticketId}/completion`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) setError((await res.json().catch(() => ({}))).error ?? "No se pudo guardar."); else setError(null);
      router.refresh();
    } finally { setBusy(false); setEditEta(false); }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
      {completedAt ? (
        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">✓ Trabajo realizado el {fmtDate(completedAt)}</span>
      ) : (
        <span className="text-gray-700">
          Trabajo pendiente{estimatedEndDate && <> · estimado para <strong>{fmtDateOnly(estimatedEndDate)}</strong></>}
        </span>
      )}
      {error && <span className="w-full text-xs text-red-700">{error}</span>}
      {canEdit && (
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {!completedAt && (editEta ? (
            <>
              <input type="date" value={eta} onChange={(e) => setEta(e.target.value)} className="rounded-md border border-gray-300 px-2 py-1 text-sm" />
              <button onClick={() => patch({ estimatedEndDate: eta || null })} disabled={busy} className="rounded-md bg-gray-900 px-3 py-1 text-xs text-white disabled:opacity-50">Guardar</button>
              <button onClick={() => setEditEta(false)} className="text-xs text-gray-500">Cancelar</button>
            </>
          ) : (
            <button onClick={() => setEditEta(true)} className="rounded-md border px-3 py-1 text-xs hover:bg-white">Fecha estimada</button>
          ))}
          {completedAt ? (
            <button onClick={() => patch({ completed: false })} disabled={busy} className="rounded-md border px-3 py-1 text-xs hover:bg-white disabled:opacity-50">Desmarcar</button>
          ) : (
            <button onClick={() => patch({ completed: true })} disabled={busy} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Marcar como realizado</button>
          )}
        </div>
      )}
    </div>
  );
}
