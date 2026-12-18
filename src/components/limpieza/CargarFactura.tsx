"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/lib/upload-client";
import { AdjuntoInput } from "@/components/ui/AdjuntoInput";
import type { FacturaLeida } from "@/lib/leer-factura";
import { parsearTextoFactura, type ProductoMatch } from "@/lib/ocr-factura";

interface Fila { descripcion: string; cantidad: number; productoId: string; confianza: "alta" | "media" | "baja"; incluir: boolean; precioUnitario: number | null }
const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

export function CargarFactura({ sedes, sedeInicial, productos, catalogo, iaDisponible }: { sedes: { id: string; name: string }[]; sedeInicial: string; productos: { id: string; label: string }[]; catalogo: ProductoMatch[]; iaDisponible: boolean }) {
  const router = useRouter();
  const [modo, setModo] = useState<"ia" | "ocr">(iaDisponible ? "ia" : "ocr");
  const [progreso, setProgreso] = useState<string | null>(null);

  /** OCR en el navegador con tesseract.js (español). Sólo imágenes. */
  async function leerConOcr(f: File): Promise<FacturaLeida> {
    if (f.type === "application/pdf") throw new Error("El OCR básico sólo lee fotos. Para PDF usá la lectura con IA o sacale una captura.");
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("spa", 1, { logger: (m: { status: string; progress: number }) => setProgreso(`${m.status === "recognizing text" ? "Leyendo" : "Preparando"}… ${Math.round((m.progress ?? 0) * 100)}%`) });
    try {
      const { data } = await worker.recognize(f);
      return parsearTextoFactura(data.text, catalogo);
    } finally { await worker.terminate(); setProgreso(null); }
  }
  const [sede, setSede] = useState(sedeInicial);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [leida, setLeida] = useState<FacturaLeida | null>(null);
  const [filas, setFilas] = useState<Fila[]>([]);
  const [paso, setPaso] = useState<"subir" | "leyendo" | "revisar" | "listo">("subir");
  const [error, setError] = useState<string | null>(null);
  const [resumen, setResumen] = useState<string | null>(null);

  async function leer() {
    if (!file) return setError("Elegí o sacá la foto de la factura.");
    setError(null); setPaso("leyendo");
    try {
      let f: FacturaLeida;
      if (modo === "ocr") {
        f = await leerConOcr(file);
      } else {
        const u = url ?? (await uploadFile(file));
        setUrl(u);
        const res = await fetch("/api/limpieza/leer-factura", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: u }) });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error ?? "No se pudo leer la factura.");
        f = body as FacturaLeida;
      }
      setLeida(f);
      setFilas(f.renglones.map((r) => ({ descripcion: r.descripcion, cantidad: r.cantidad, productoId: r.productoId ?? "", confianza: r.confianza, incluir: !!r.productoId && r.cantidad > 0, precioUnitario: r.precioUnitario })));
      setPaso("revisar");
    } catch (e) { setError((e as Error).message); setPaso("subir"); }
  }

  async function cargar() {
    const aCargar = filas.filter((f) => f.incluir && f.productoId && f.cantidad > 0);
    if (aCargar.length === 0) return setError("No hay renglones para cargar: asigná un producto y tildá los que correspondan.");
    setError(null); setPaso("leyendo");
    const nota = `Factura ${leida?.numero ?? ""} ${leida?.proveedor ?? ""}`.trim();
    let okCount = 0; const fallas: string[] = [];
    for (const f of aCargar) {
      const res = await fetch("/api/limpieza/movimientos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: f.productoId, locationId: sede, type: "INGRESO", quantity: f.cantidad, note: nota }) });
      if (res.ok) okCount++; else fallas.push(f.descripcion);
    }
    setResumen(`${okCount} renglones ingresados al inventario de ${sedes.find((s) => s.id === sede)?.name ?? "la sede"}.${fallas.length ? ` No se pudieron cargar: ${fallas.join(", ")}.` : ""}`);
    setPaso("listo");
    router.refresh();
  }

  const badge = (c: Fila["confianza"]) => c === "alta" ? "bg-emerald-100 text-emerald-800" : c === "media" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:grid-cols-2">
        <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Sede que recibe la mercadería</span>
          <select value={sede} onChange={(e) => setSede(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" disabled={paso !== "subir"}>{sedes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        </label>
        <div className="sm:col-span-2"><AdjuntoInput label="Factura o remito (foto o PDF)" value={file} onChange={(f) => { setFile(f); setUrl(null); setLeida(null); setFilas([]); setPaso("subir"); setResumen(null); }} /></div>
        <div className="sm:col-span-2">
          <span className="mb-1 block text-sm font-medium text-gray-700">Cómo leerla</span>
          <div className="flex flex-wrap gap-2 text-sm">
            <button type="button" onClick={() => setModo("ia")} disabled={!iaDisponible || paso !== "subir"} className={`rounded-lg border px-3 py-1.5 ${modo === "ia" ? "border-violet-600 bg-violet-600 text-white" : "border-gray-300 bg-white"} disabled:opacity-40`}>Con IA (recomendado){!iaDisponible && " · sin configurar"}</button>
            <button type="button" onClick={() => setModo("ocr")} disabled={paso !== "subir"} className={`rounded-lg border px-3 py-1.5 ${modo === "ocr" ? "border-gray-800 bg-gray-800 text-white" : "border-gray-300 bg-white"}`}>OCR básico (gratis, sólo fotos)</button>
          </div>
          <p className="mt-1 text-xs text-gray-500">{modo === "ia" ? "La IA entiende la factura completa y elige el producto del catálogo. Tarda unos segundos." : "El OCR lee el texto de la foto en tu dispositivo y la app adivina el producto por palabras clave: revisá bien cada renglón. Funciona mejor con facturas impresas, foto derecha y buena luz."}</p>
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <button onClick={leer} disabled={!file || paso === "leyendo"} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{paso === "leyendo" && !leida ? "Leyendo la factura…" : "Leer factura"}</button>
          {paso === "leyendo" && <span className="text-sm text-gray-500">{progreso ?? "Esto tarda unos segundos."}</span>}
        </div>
        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</p>}
      </div>

      {leida && paso !== "subir" && (
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{modo === "ocr" ? "Lo que leyó el OCR" : "Lo que leyó la IA"}</h2>
            <p className="text-sm text-gray-600">{leida.proveedor ?? "Proveedor s/d"}{leida.numero && <> · N° {leida.numero}</>}{leida.fecha && <> · {leida.fecha}</>}{leida.total != null && <> · total {ars(leida.total)}</>}</p>
          </div>
          <p className="text-xs text-gray-500">Revisá cada renglón: corregí el producto o la cantidad si hace falta, destildá lo que no sea stock de limpieza. Sólo lo tildado ingresa al inventario.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600"><tr><th className="p-2"></th><th className="p-2">En la factura</th><th className="p-2">Producto del catálogo</th><th className="p-2 text-right">Cantidad</th><th className="p-2">Confianza</th></tr></thead>
              <tbody className="divide-y divide-gray-100">
                {filas.map((f, i) => (
                  <tr key={i} className={f.incluir ? "" : "opacity-50"}>
                    <td className="p-2"><input type="checkbox" checked={f.incluir} disabled={paso === "listo"} onChange={(e) => setFilas(filas.map((x, j) => j === i ? { ...x, incluir: e.target.checked } : x))} /></td>
                    <td className="p-2"><div>{f.descripcion}</div>{f.precioUnitario != null && <div className="text-xs text-gray-500">{ars(f.precioUnitario)} c/u</div>}</td>
                    <td className="p-2">
                      <select value={f.productoId} disabled={paso === "listo"} onChange={(e) => setFilas(filas.map((x, j) => j === i ? { ...x, productoId: e.target.value, incluir: !!e.target.value } : x))} className={`w-full max-w-xs rounded-md border px-2 py-1 text-sm ${f.productoId ? "border-gray-300" : "border-red-300 bg-red-50"}`}>
                        <option value="">— sin asignar —</option>
                        {productos.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                      </select>
                    </td>
                    <td className="p-2 text-right"><input type="number" min={0} value={f.cantidad} disabled={paso === "listo"} onChange={(e) => setFilas(filas.map((x, j) => j === i ? { ...x, cantidad: Math.max(0, Number(e.target.value) || 0) } : x))} className="w-20 rounded-md border border-gray-300 px-2 py-1 text-right tabular-nums" /></td>
                    <td className="p-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badge(f.confianza)}`}>{f.confianza}</span></td>
                  </tr>
                ))}
                {filas.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-gray-500">No se encontraron renglones de productos{modo === "ocr" && ": probá con una foto más nítida o con la lectura con IA"}.</td></tr>}
              </tbody>
            </table>
          </div>
          {paso !== "listo" ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-gray-600">{filas.filter((f) => f.incluir && f.productoId && f.cantidad > 0).length} renglones · {filas.filter((f) => f.incluir && f.productoId).reduce((a, f) => a + f.cantidad, 0)} unidades</span>
              <button onClick={cargar} disabled={paso === "leyendo"} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Confirmar e ingresar al inventario</button>
            </div>
          ) : (
            <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{resumen} <a href={`/limpieza?sede=${sede}`} className="underline">Ver stock</a> · <button onClick={() => { setFile(null); setUrl(null); setLeida(null); setFilas([]); setPaso("subir"); setResumen(null); }} className="underline">Cargar otra factura</button></div>
          )}
        </div>
      )}
    </div>
  );
}
