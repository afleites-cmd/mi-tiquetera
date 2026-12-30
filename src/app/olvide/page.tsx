"use client";

import Link from "next/link";
import { useState } from "react";

export default function OlvidePage() {
  const [usuario, setUsuario] = useState("");
  const [estado, setEstado] = useState<"inicial" | "enviando" | "listo" | "error">("inicial");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const res = await fetch("/api/auth/olvide", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usuario }) }).catch(() => null);
    setEstado(res?.ok ? "listo" : "error");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form onSubmit={enviar} className="w-full max-w-sm space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" className="mb-3 h-14 w-14" />
          <h1 className="text-xl font-bold text-gray-900">Olvidé mi contraseña</h1>
          <p className="text-sm text-gray-500">Le avisamos al administrador del sistema para que te genere una contraseña nueva. Te la va a pasar él.</p>
        </div>
        {estado === "listo" ? (
          <div className="space-y-3">
            <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Listo, enviamos el pedido. Cuando el administrador te pase la contraseña provisoria, ingresá con ella y el sistema te va a pedir que elijas una nueva.
            </p>
            <Link href="/login" className="block w-full rounded-lg border px-4 py-2 text-center text-sm font-medium hover:bg-gray-50">Volver al ingreso</Link>
          </div>
        ) : (
          <>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-gray-700">Tu email o DNI</span>
              <input value={usuario} onChange={(e) => setUsuario(e.target.value)} type="text" required minLength={3} autoComplete="username" className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            {estado === "error" && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">No se pudo enviar el pedido. Probá de nuevo en un momento.</p>}
            <button type="submit" disabled={estado === "enviando"} className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
              {estado === "enviando" ? "Enviando…" : "Pedir contraseña nueva"}
            </button>
            <p className="text-center text-sm"><Link href="/login" className="text-blue-700 hover:underline">Volver al ingreso</Link></p>
          </>
        )}
      </form>
    </main>
  );
}
