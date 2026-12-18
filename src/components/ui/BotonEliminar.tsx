"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Botón de borrado con confirmación en la propia página (sin diálogos del navegador). */
export function BotonEliminar({
  url,
  confirm,
  label = "Eliminar",
  redirectTo,
  className = "",
  body,
}: {
  url: string;
  confirm: string;
  label?: string;
  redirectTo?: string;
  className?: string;
  /** Cuerpo JSON opcional para el DELETE (p. ej. { id }). */
  body?: object;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(url, { method: "DELETE", ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo eliminar.");
      setOpen(false);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 ${className}`}
      >
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs">
      <span className="text-red-800">{confirm}</span>
      <button type="button" onClick={run} disabled={busy} className="rounded-md bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700 disabled:opacity-50">
        {busy ? "…" : "Sí, eliminar"}
      </button>
      <button type="button" onClick={() => { setOpen(false); setError(null); }} disabled={busy} className="rounded-md border border-gray-300 bg-white px-3 py-1 text-gray-700 hover:bg-gray-50">
        No
      </button>
      {error && <span className="w-full text-red-700">{error}</span>}
    </span>
  );
}
