"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CleaningOrderStatus } from "@/generated/prisma/enums";

/** Botones de compras en el consolidado: comprado → entregado (ingresa al stock de la sede). */
export function EstadoPedidoBoton({ id, status }: { id: string; status: CleaningOrderStatus }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function set(s: CleaningOrderStatus) {
    setBusy(true); setError(null);
    try {
      const res = await fetch(`/api/limpieza/pedidos/${id}/estado`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: s }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Error");
      router.refresh();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  if (status === "ENTREGADO") return <span className="text-xs text-emerald-700">✓ en stock</span>;
  return (
    <div className="flex flex-col items-end gap-1">
      {status !== "COMPRADO" && <button onClick={() => set("COMPRADO")} disabled={busy} className="rounded-md bg-amber-500 px-2 py-1 text-xs font-semibold text-white disabled:opacity-50">Comprado</button>}
      <button onClick={() => set("ENTREGADO")} disabled={busy} className="rounded-md bg-emerald-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-50">Entregado</button>
      {error && <span className="text-[10px] text-red-700">{error}</span>}
    </div>
  );
}
