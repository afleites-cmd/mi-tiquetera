"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/lib/upload-client";
import { AdjuntoInput } from "@/components/ui/AdjuntoInput";
import type { Area } from "@/lib/areas";

/** Alta rápida de un producto que no está en el catálogo (desde el stock o el pedido). */
export function NuevoProductoInline({ area, categorias, onCreated, label = "+ Agregar producto que no está" }: { area: Area; categorias: { id: string; name: string }[]; onCreated?: (p: { id: string; name: string; categoryId: string }) => void; label?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [nuevaCat, setNuevaCat] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [presentation, setPresentation] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setBusy(true);
    try {
      let catId = categoryId;
      if (catId === "__nueva") {
        const rc = await fetch("/api/limpieza/categorias", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: nuevaCat, area }) });
        const bc = await rc.json().catch(() => ({}));
        if (!rc.ok) throw new Error(bc.error ?? "No se pudo crear la categoría");
        catId = bc.id;
      }
      if (!catId) throw new Error("Elegí la categoría");
      const photoUrl = photo ? await uploadFile(photo) : undefined;
      const res = await fetch("/api/limpieza/productos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categoryId: catId, name, brand: brand || undefined, presentation: presentation || undefined, photoUrl }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "No se pudo crear el producto");
      setOpen(false); setName(""); setBrand(""); setPresentation(""); setPhoto(null); setNuevaCat("");
      onCreated?.({ id: body.id, name: body.name, categoryId: catId });
      router.refresh();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  if (!open) return <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-dashed border-gray-400 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">{label}</button>;
  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
      <div className="flex items-center justify-between"><h3 className="font-semibold">Nuevo producto</h3><button type="button" onClick={() => setOpen(false)} className="text-sm text-gray-500">Cancelar</button></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Categoría</span>
          <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={input}>
            <option value="">Elegir…</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value="__nueva">+ Nueva categoría…</option>
          </select>
        </label>
        {categoryId === "__nueva" && <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Nombre de la categoría</span><input required value={nuevaCat} onChange={(e) => setNuevaCat(e.target.value)} className={input} placeholder="ej. Desengrasantes" /></label>}
        <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Producto</span><input required autoFocus value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="ej. Desengrasante de cocina" /></label>
        <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Marca (opcional)</span><input value={brand} onChange={(e) => setBrand(e.target.value)} className={input} /></label>
        <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Presentación (opcional)</span><input value={presentation} onChange={(e) => setPresentation(e.target.value)} className={input} placeholder="ej. 500 ml, pack x4" /></label>
      </div>
      <AdjuntoInput label="Foto (opcional)" allowPdf={false} value={photo} onChange={setPhoto} />
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Guardando…" : "Crear producto"}</button>
    </form>
  );
}
