"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdjuntoInput } from "@/components/ui/AdjuntoInput";
import { parsearTextoFactura, type FacturaLeida, type ProductoMatch } from "@/lib/ocr-factura";
import { AREAS, type Area } from "@/lib/areas";

interface Fila { descripcion: string; cantidad: number; productoId: string; confianza: "alta" | "media" | "baja"; incluir: boolean; precioUnitario: number | null }
const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

export function CargarFactura({ area, sedes, sedeInicial, productos, catalogo }: { area: Area; sedes: { id: string; name: string }[]; sedeInicial: string; productos: { id: string; label: string }[]; catalogo: ProductoMatch[] }) {
  const router = useRouter();
  const [progreso, setProgreso] = useState<string | null>(null);

  /** Convierte cada página del PDF en imagen (pdf.js) para pasarla por el OCR. */
  async function paginasDePdf(f: File): Promise<HTMLCanvasElement[]> {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise;
    const canvases: HTMLCanvasElement[] = [];
    for (let i = 1; i <= Math.min(doc.numPages, 6); i++) {
      setProgreso(`Preparando página ${i} de ${doc.numPages}…`);
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width; canvas.height = viewport.height;
      await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport }).promise;
      canvases.push(canvas);
    }
    return canvases;
  }

  /** OCR en el navegador con tesseract.js (español): fotos y PDF (página por página). */
  async function leerConOcr(f: File): Promise<FacturaLeida> {
    const fuentes: (File | HTMLCanvasElement)[] = f.type === "application/pdf" ? await paginasDePdf(f) : [f];
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("spa", 1, { logger: (m: { status: string; progress: number }) => setProgreso(`${m.status === "recognizing text" ? "Leyendo" : "Preparando"}… ${Math.round((m.progress ?? 0) * 100)}%`) });
    try {
      let texto = "";
      for (const src of fuentes) { const { data } = await worker.recognize(src); texto += data.text + "\n"; }
      return parsearTextoFactura(texto, catalogo);
    } finally { await worker.terminate(); setProgreso(null); }
  }
  const [sede, setSede] = useState(sedeInicial);
  const [file, setFile] = useState<File | null>(null);
  const [leida, setLeida] = useState<FacturaLeida | null>(null);
  const [filas, setFilas] = useState<Fila[]>([]);
  const [paso, setPaso] = useState<"subir" | "leyendo" | "revisar" | "listo">("subir");
  const [error, setError] = useState<string | null>(null);
  const [resumen, setResumen] = useState<string | null>(null);

  async function leer() {
    if (!file) return setError("Elegí o sacá la foto de la factura.");
    setError(null); setPaso("leyendo");
    try {
      const f: FacturaLeida = await leerConOcr(file);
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
        <div className="sm:col-span-2"><AdjuntoInput label="Factura o remito (foto o PDF)" value={file} onChange={(f) => { setFile(f); setLeida(null); setFilas([]); setPaso("subir"); setResumen(null); }} /></div>
        <p className="text-xs text-gray-500 sm:col-span-2">La lectura se hace en tu dispositivo (OCR) y la app sugiere el producto del catálogo por palabras clave: revisá cada renglón antes de confirmar. Acepta fotos y PDF (hasta 6 páginas). Funciona mejor con facturas impresas, foto derecha, sin sombras y con buena luz. La primera vez descarga el motor de lectura (~15 MB).</p>
        <div className="flex items-center gap-3 sm:col-span-2">
          <button onClick={leer} disabled={!file || paso === "leyendo"} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{paso === "leyendo" && !leida ? "Leyendo la factura…" : "Leer factura"}</button>
          {paso === "leyendo" && <span className="text-sm text-gray-500">{progreso ?? "Esto tarda unos segundos."}</span>}
        </div>
        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</p>}
      </div>

      {leida && paso !== "subir" && (
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Lo que leyó el OCR</h2>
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
                {filas.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-gray-500">No se encontraron renglones de productos: probá con una foto más nítida y derecha.</td></tr>}
              </tbody>
            </table>
          </div>
          {paso !== "listo" ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-gray-600">{filas.filter((f) => f.incluir && f.productoId && f.cantidad > 0).length} renglones · {filas.filter((f) => f.incluir && f.productoId).reduce((a, f) => a + f.cantidad, 0)} unidades</span>
              <button onClick={cargar} disabled={paso === "leyendo"} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Confirmar e ingresar al inventario</button>
            </div>
          ) : (
            <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{resumen} <a href={`/${AREAS[area].slug}?sede=${sede}`} className="underline">Ver stock</a> · <button onClick={() => { setFile(null); setLeida(null); setFilas([]); setPaso("subir"); setResumen(null); }} className="underline">Cargar otra factura</button></div>
          )}
        </div>
      )}
    </div>
  );
}
