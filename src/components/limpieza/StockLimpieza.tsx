"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CleaningMoveType } from "@/generated/prisma/enums";
import { NuevoProductoInline } from "./NuevoProductoInline";
import { AREAS, type Area } from "@/lib/areas";

export interface ProductoStock { id: string; name: string; brand: string | null; presentation: string | null; photoUrl: string | null; inventory: number; inUse: number; terminadosMes: number; duraDias: number | null; consumoMensual: number; enUsoDesdeDias: number | null }
const fmtDur = (d: number | null) => d === null ? null : d < 1 ? "menos de 1 día" : d < 2 ? "1 día" : d < 14 ? `${Math.round(d)} días` : d < 60 ? `${Math.round(d / 7)} sem.` : `${Math.round(d / 30)} meses`;
export interface CategoriaStock { id: string; name: string; icon: string; products: ProductoStock[] }

const ACCIONES: { type: CleaningMoveType; label: string; help: string; cls: string }[] = [
  { type: "INGRESO", label: "+ Ingreso", help: "Llegó mercadería al depósito", cls: "bg-blue-600 text-white hover:bg-blue-700" },
  { type: "A_USO", label: "Pasar a uso", help: "Se abrió / se empezó a usar", cls: "bg-amber-500 text-white hover:bg-amber-600" },
  { type: "TERMINADO", label: "Terminado", help: "Se acabó y se descarta", cls: "bg-gray-700 text-white hover:bg-gray-800" },
  { type: "AJUSTE", label: "Ajustar", help: "Corregir el conteo del inventario", cls: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50" },
];

/** Stock por categoría con las tres etapas: Inventario → En uso → Terminado. */
export function StockLimpieza({ area, categorias, locationId, todasCategorias, gestiona }: { area: Area; categorias: CategoriaStock[]; locationId: string; todasCategorias: { id: string; name: string }[]; gestiona: boolean }) {
  const acciones = gestiona ? ACCIONES : ACCIONES.filter((a) => a.type === "A_USO" || a.type === "TERMINADO");
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<{ productId: string; type: CleaningMoveType } | null>(null);
  const [qty, setQty] = useState("1");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [colapsadas, setColapsadas] = useState<Set<string>>(new Set());

  const filtro = q.trim().toLowerCase();
  const visibles = categorias
    .map((c) => ({ ...c, products: c.products.filter((p) => !filtro || [c.name, p.name, p.brand, p.presentation].join(" ").toLowerCase().includes(filtro)) }))
    .filter((c) => c.products.length > 0);

  function abrir(productId: string, type: CleaningMoveType, p: ProductoStock) {
    setOpen({ productId, type });
    setQty(type === "AJUSTE" ? String(p.inventory) : "1");
    setNote(""); setError(null);
  }

  async function confirmar() {
    if (!open) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/limpieza/movimientos", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: open.productId, locationId, type: open.type, quantity: Number(qty), note: note || undefined }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo registrar.");
      setOpen(null);
      router.refresh();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto, marca o categoría…" className="min-w-[14rem] flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
      </div>
      {gestiona ? (
        <NuevoProductoInline area={area} categorias={todasCategorias} label="+ Agregar producto que no está en la lista" />
      ) : (
        <p className="text-xs text-gray-500">Acá marcás lo que abrís (<strong>Pasar a uso</strong>) y lo que se acaba (<strong>Terminado</strong>). Lo que llega se carga solo cuando compras entrega tu pedido del mes; si falta algo, pedilo en <a href={`/${AREAS[area].slug}/pedidos?sede=${locationId}`} className="underline">Pedido del mes</a>.</p>
      )}
      {visibles.length === 0 && <p className="text-sm text-gray-500">Nada coincide con la búsqueda.</p>}
      {visibles.map((c) => {
        const cerrada = colapsadas.has(c.id) && !filtro;
        const tot = c.products.reduce((a, p) => ({ inv: a.inv + p.inventory, uso: a.uso + p.inUse }), { inv: 0, uso: 0 });
        return (
          <section key={c.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <button type="button" onClick={() => setColapsadas((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })} className="flex w-full items-center justify-between bg-gray-50 px-4 py-3 text-left">
              <span className="font-semibold text-gray-900">{c.name} <span className="ml-1 text-xs font-normal text-gray-500">{c.products.length} {c.products.length === 1 ? "producto" : "productos"}</span></span>
              <span className="text-xs text-gray-600"><span className="font-semibold text-blue-700">{tot.inv}</span> inv. · <span className="font-semibold text-amber-700">{tot.uso}</span> en uso {cerrada ? "▸" : "▾"}</span>
            </button>
            {!cerrada && (
              <ul className="divide-y divide-gray-100">
                {c.products.map((p) => (
                  <li key={p.id} className="p-3 sm:p-4">
                    <div className="flex gap-3">
                      {p.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <a href={p.photoUrl} target="_blank" rel="noreferrer" className="shrink-0"><img src={p.photoUrl} alt="" className="h-16 w-16 rounded-lg border object-cover" /></a>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.icon} alt="" title="Sin foto propia: ícono de la categoría" className="h-16 w-16 shrink-0 rounded-lg" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-gray-900">{p.name}{p.brand && <span className="text-gray-500"> · {p.brand}</span>}</div>
                        {p.presentation && <div className="text-xs text-gray-500">{p.presentation}</div>}
                        {(p.duraDias !== null || p.consumoMensual > 0 || p.enUsoDesdeDias !== null) && (
                          <div className="mt-0.5 text-xs text-gray-500">
                            {p.duraDias !== null && <span title="Promedio desde que se abre hasta que se termina">⏱ dura ~{fmtDur(p.duraDias)} en uso</span>}
                            {p.consumoMensual > 0 && <span>{p.duraDias !== null && " · "}consumo ~{p.consumoMensual} / mes</span>}
                            {p.enUsoDesdeDias !== null && p.inUse > 0 && <span> · abierto hace {p.enUsoDesdeDias} d{p.duraDias !== null && p.enUsoDesdeDias > p.duraDias * 1.5 ? " ⚠" : ""}</span>}
                          </div>
                        )}
                        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-lg bg-blue-50 py-1"><div className="text-lg font-bold leading-tight text-blue-900">{p.inventory}</div><div className="text-[10px] uppercase text-blue-700">Inventario</div></div>
                          <div className="rounded-lg bg-amber-50 py-1"><div className="text-lg font-bold leading-tight text-amber-900">{p.inUse}</div><div className="text-[10px] uppercase text-amber-700">En uso</div></div>
                          <div className="rounded-lg bg-gray-100 py-1"><div className="text-lg font-bold leading-tight text-gray-800">{p.terminadosMes}</div><div className="text-[10px] uppercase text-gray-600">Terminados (mes)</div></div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {acciones.map((a) => (
                            <button key={a.type} type="button" title={a.help} onClick={() => abrir(p.id, a.type, p)}
                              disabled={(a.type === "A_USO" && p.inventory === 0) || (a.type === "TERMINADO" && p.inUse === 0)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${a.cls} ${open?.productId === p.id && open.type === a.type ? "ring-2 ring-offset-1 ring-gray-400" : ""}`}>
                              {a.label}
                            </button>
                          ))}
                        </div>
                        {open?.productId === p.id && (
                          <form onSubmit={(e) => { e.preventDefault(); confirmar(); }} className="mt-2 flex flex-wrap items-end gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2">
                            <label className="text-xs">
                              <span className="mb-0.5 block text-gray-600">{open.type === "AJUSTE" ? "Inventario real" : "Cantidad"}</span>
                              <input autoFocus type="number" min={open.type === "AJUSTE" ? 0 : 1} inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} className="w-24 rounded-md border border-gray-300 px-2 py-1.5 text-sm" />
                            </label>
                            <label className="min-w-[10rem] flex-1 text-xs">
                              <span className="mb-0.5 block text-gray-600">Nota (opcional)</span>
                              <input value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm" placeholder={open.type === "INGRESO" ? "ej. compra del 15/12" : ""} />
                            </label>
                            <button type="submit" disabled={busy} className="rounded-md bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{busy ? "…" : "Confirmar"}</button>
                            <button type="button" onClick={() => setOpen(null)} className="rounded-md border bg-white px-3 py-1.5 text-xs">Cancelar</button>
                            {error && <p className="w-full text-xs text-red-700">{error}</p>}
                          </form>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
