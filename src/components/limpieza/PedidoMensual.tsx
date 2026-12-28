"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CleaningOrderStatus } from "@/generated/prisma/enums";
import { NuevoProductoInline } from "./NuevoProductoInline";
import type { Area } from "@/lib/areas";

interface Prod { id: string; name: string; presentation: string | null; brand: string | null; quantity: number; note: string; ultimo: number; inventory: number; inUse: number; sugerido: number | null }
interface Cat { id: string; name: string; products: Prod[] }

/** Planilla de pedido del mes: cantidades por producto, con el último pedido y el stock actual como referencia. */
export function PedidoMensual({ area, month, locationId, categorias, todasCategorias, pedido, ultimoMes, compras }: {
  area: Area; month: string; locationId: string; categorias: Cat[]; todasCategorias: { id: string; name: string }[];
  pedido: { id: string; status: CleaningOrderStatus; note: string | null } | null;
  ultimoMes: string | null; compras: boolean;
}) {
  const router = useRouter();
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(categorias.flatMap((c) => c.products.map((p) => [p.id, p.quantity]))));
  const [note, setNote] = useState(pedido?.note ?? "");
  const [soloPedidos, setSoloPedidos] = useState(false);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [nuevos, setNuevos] = useState<{ id: string; name: string; categoryId: string }[]>([]);

  const editable = !pedido || pedido.status === "BORRADOR" || pedido.status === "ENVIADO" || (compras && pedido.status === "COMPRADO");
  const total = Object.values(qty).reduce((a, b) => a + b, 0);
  const nProd = Object.values(qty).filter((v) => v > 0).length;

  async function guardar(enviar: boolean) {
    setBusy(enviar ? "enviar" : "guardar"); setMsg(null);
    try {
      const res = await fetch("/api/limpieza/pedidos", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ area, month, locationId, note: note || undefined, enviar, items: Object.entries(qty).map(([productId, quantity]) => ({ productId, quantity })) }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo guardar.");
      setMsg({ ok: true, text: enviar ? "Pedido enviado a compras." : "Pedido guardado." });
      router.refresh();
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); } finally { setBusy(null); }
  }

  async function estado(status: CleaningOrderStatus) {
    if (!pedido) return;
    setBusy(status); setMsg(null);
    try {
      const res = await fetch(`/api/limpieza/pedidos/${pedido.id}/estado`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo cambiar el estado.");
      setMsg({ ok: true, text: status === "ENTREGADO" ? "Entregado: las cantidades ingresaron al inventario de la sede." : "Estado actualizado." });
      router.refresh();
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); } finally { setBusy(null); }
  }

  const filtro = q.trim().toLowerCase();
  const visibles = categorias.map((c) => ({ ...c, products: c.products.filter((p) => (!soloPedidos || qty[p.id] > 0 || p.ultimo > 0) && (!filtro || `${c.name} ${p.name} ${p.brand ?? ""}`.toLowerCase().includes(filtro))) })).filter((c) => c.products.length > 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto…" className="min-w-[12rem] flex-1 rounded-lg border border-gray-300 px-3 py-2" />
        <label className="flex items-center gap-2"><input type="checkbox" checked={soloPedidos} onChange={(e) => setSoloPedidos(e.target.checked)} /> Sólo lo pedido / lo habitual</label>
        {editable && ultimoMes && (
          <button type="button" onClick={() => setQty((s) => Object.fromEntries(Object.keys(s).map((id) => [id, categorias.flatMap((c) => c.products).find((p) => p.id === id)?.ultimo ?? 0])))} className="rounded-lg border px-3 py-2 hover:bg-gray-50">Copiar último pedido</button>
        )}
        {editable && categorias.some((c) => c.products.some((p) => p.sugerido !== null)) && (
          <button type="button" title="Consumo mensual estimado menos lo que hay en inventario" onClick={() => setQty((s) => Object.fromEntries(Object.keys(s).map((id) => { const p = categorias.flatMap((c) => c.products).find((p) => p.id === id); return [id, p?.sugerido ?? s[id] ?? 0]; })))} className="rounded-lg border px-3 py-2 hover:bg-gray-50">Usar sugerido por consumo</button>
        )}
      </div>

      {editable && compras && (
        <NuevoProductoInline
          area={area}
          categorias={todasCategorias}
          onCreated={(p) => { setNuevos((n) => [...n, p]); setQty((s) => ({ ...s, [p.id]: 1 })); }}
        />
      )}
      {nuevos.length > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          Agregados a este pedido: {nuevos.map((n) => (
            <span key={n.id} className="mr-3 inline-flex items-center gap-1">{n.name}
              <input type="number" min={0} value={qty[n.id] ?? 1} onChange={(e) => setQty((s) => ({ ...s, [n.id]: Math.max(0, Number(e.target.value) || 0) }))} className="h-7 w-14 rounded-md border border-gray-300 text-center text-xs" />
            </span>
          ))} <span className="text-xs text-emerald-700">(guardá para que queden en el pedido)</span>
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
            <tr><th className="p-3">Producto</th><th className="p-3 text-right">Último pedido</th><th className="p-3 text-right">Stock (inv. / uso)</th><th className="p-3 text-right" title="Consumo mensual estimado menos inventario">Sugerido</th><th className="p-3 text-right">Pedir</th></tr>
          </thead>
          <tbody>
            {visibles.map((c) => (
              <>
                <tr key={c.id} className="bg-gray-50"><td colSpan={5} className="px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-gray-700">{c.name}</td></tr>
                {c.products.map((p) => (
                  <tr key={p.id} className={`border-t border-gray-100 ${qty[p.id] > 0 ? "bg-blue-50/40" : ""}`}>
                    <td className="p-3"><div className="font-medium">{p.name}</div><div className="text-xs text-gray-500">{[p.brand, p.presentation].filter(Boolean).join(" · ")}</div></td>
                    <td className="p-3 text-right tabular-nums text-gray-500">{p.ultimo || "—"}</td>
                    <td className="p-3 text-right tabular-nums text-gray-500">{p.inventory} / {p.inUse}</td>
                    <td className="p-3 text-right tabular-nums text-gray-500">{p.sugerido !== null ? (p.sugerido > 0 ? <span className="font-semibold text-blue-700">{p.sugerido}</span> : "0") : "—"}</td>
                    <td className="p-3 text-right">
                      {editable ? (
                        <div className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => setQty((s) => ({ ...s, [p.id]: Math.max(0, (s[p.id] ?? 0) - 1) }))} className="h-8 w-8 rounded-md border text-lg leading-none hover:bg-gray-50">−</button>
                          <input type="number" min={0} inputMode="numeric" value={qty[p.id] ?? 0} onChange={(e) => setQty((s) => ({ ...s, [p.id]: Math.max(0, Number(e.target.value) || 0) }))} className="h-8 w-16 rounded-md border border-gray-300 text-center tabular-nums" />
                          <button type="button" onClick={() => setQty((s) => ({ ...s, [p.id]: (s[p.id] ?? 0) + 1 }))} className="h-8 w-8 rounded-md border text-lg leading-none hover:bg-gray-50">+</button>
                        </div>
                      ) : <span className="font-semibold tabular-nums">{qty[p.id] || "—"}</span>}
                    </td>
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sticky bottom-0 rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm"><strong>{nProd}</strong> productos · <strong>{total}</strong> unidades</div>
          {editable && <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nota para compras (opcional)" className="min-w-[14rem] flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm" />}
          <div className="flex flex-wrap gap-2">
            {editable && <button onClick={() => guardar(false)} disabled={!!busy} className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50">{busy === "guardar" ? "…" : "Guardar borrador"}</button>}
            {editable && (!pedido || pedido.status === "BORRADOR") && <button onClick={() => guardar(true)} disabled={!!busy || total === 0} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{busy === "enviar" ? "…" : "Enviar a compras"}</button>}
            {editable && pedido?.status === "ENVIADO" && <button onClick={() => guardar(false)} disabled={!!busy} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">Guardar cambios</button>}
            {compras && pedido && pedido.status !== "ENTREGADO" && (
              <>
                {pedido.status !== "COMPRADO" && <button onClick={() => estado("COMPRADO")} disabled={!!busy} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50">Marcar comprado</button>}
                <button onClick={() => estado("ENTREGADO")} disabled={!!busy} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Entregado → ingresa al stock</button>
              </>
            )}
          </div>
        </div>
        {msg && <p className={`mt-2 text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p>}
        {pedido?.status === "ENTREGADO" && <p className="mt-2 text-xs text-gray-500">Pedido entregado: las cantidades ya ingresaron al inventario.</p>}
      </div>
    </div>
  );
}
