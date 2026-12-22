"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadFile } from "@/lib/upload-client";
import { AdjuntoInput } from "@/components/ui/AdjuntoInput";
import { BotonEliminar } from "@/components/ui/BotonEliminar";
import type { Area } from "@/lib/areas";

interface Producto { id: string; name: string; brand: string | null; presentation: string | null; photoUrl: string | null; active: boolean; moves: number }
interface Categoria { id: string; name: string; icon: string; products: Producto[] }

const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";

/** Alta de categorías y productos (con foto); activar/desactivar y cambiar la foto. */
export function ProductosLimpieza({ area, categorias, admin }: { area: Area; categorias: Categoria[]; admin: boolean }) {
  const router = useRouter();
  const [catName, setCatName] = useState("");
  const [categoryId, setCategoryId] = useState(categorias[0]?.id ?? "");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [presentation, setPresentation] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fotoPara, setFotoPara] = useState<string | null>(null);
  const [fotoNueva, setFotoNueva] = useState<File | null>(null);
  const [fotoUrl, setFotoUrl] = useState("");
  const buscarFoto = (p: Producto) => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent([p.name, p.brand, p.presentation].filter(Boolean).join(" "))}`;

  async function call(url: string, init: RequestInit) {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? "Error");
    return body;
  }

  async function crearCategoria(e: React.FormEvent) {
    e.preventDefault(); setError(null); setBusy("cat");
    try { const c = await call("/api/limpieza/categorias", { method: "POST", body: JSON.stringify({ name: catName, area }) }); setCatName(""); setCategoryId(c.id); router.refresh(); }
    catch (err) { setError((err as Error).message); } finally { setBusy(null); }
  }

  async function crearProducto(e: React.FormEvent) {
    e.preventDefault(); setError(null); setBusy("prod");
    try {
      const photoUrl = photo ? await uploadFile(photo) : undefined;
      await call("/api/limpieza/productos", { method: "POST", body: JSON.stringify({ categoryId, name, brand: brand || undefined, presentation: presentation || undefined, photoUrl }) });
      setName(""); setBrand(""); setPresentation(""); setPhoto(null); router.refresh();
    } catch (err) { setError((err as Error).message); } finally { setBusy(null); }
  }

  async function patch(id: string, data: object) {
    setError(null); setBusy(id);
    try { await call(`/api/limpieza/productos/${id}`, { method: "PATCH", body: JSON.stringify(data) }); router.refresh(); }
    catch (err) { setError((err as Error).message); } finally { setBusy(null); }
  }

  async function cambiarFoto(id: string) {
    if (!fotoNueva && !fotoUrl.trim()) return;
    setBusy(id); setError(null);
    try {
      const photoUrl = fotoNueva ? await uploadFile(fotoNueva) : fotoUrl.trim();
      await patch(id, { photoUrl }); setFotoPara(null); setFotoNueva(null); setFotoUrl("");
    } catch (err) { setError((err as Error).message); } finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <form onSubmit={crearProducto} className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold">Nuevo producto</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Categoría</span>
              <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={input}>
                <option value="">Elegir…</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Nombre</span><input required value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder={area === "LIMPIEZA" ? "ej. Lavandina concentrada" : "ej. Resma A4 75 g"} /></label>
            <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Marca (opcional)</span><input value={brand} onChange={(e) => setBrand(e.target.value)} className={input} placeholder={area === "LIMPIEZA" ? "ej. Ayudín" : "ej. Autor"} /></label>
            <label className="block text-sm"><span className="mb-1 block font-medium text-gray-700">Presentación (opcional)</span><input value={presentation} onChange={(e) => setPresentation(e.target.value)} className={input} placeholder={area === "LIMPIEZA" ? "ej. bidón 5 L" : "ej. paquete x500"} /></label>
          </div>
          <AdjuntoInput label="Foto del producto (opcional)" value={photo} onChange={setPhoto} />
          <button type="submit" disabled={busy === "prod" || !categoryId} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">{busy === "prod" ? "Guardando…" : "Agregar producto"}</button>
        </form>
        <form onSubmit={crearCategoria} className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Nueva categoría</h2>
          <p className="text-xs text-gray-500">Agrupa productos del mismo tipo ({area === "LIMPIEZA" ? "Lavandina, Perfume de piso…" : "Hojas, Lapiceras, Carpetas…"}), aunque sean de distintas marcas.</p>
          <input required value={catName} onChange={(e) => setCatName(e.target.value)} className={input} placeholder={area === "LIMPIEZA" ? "ej. Desengrasante" : "ej. Post-it"} />
          <button type="submit" disabled={busy === "cat"} className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50">Crear categoría</button>
        </form>
      </div>
      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {categorias.map((c) => (
        <section key={c.id} className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <h3 className="border-b bg-gray-50 px-4 py-2 font-semibold">{c.name} <span className="text-xs font-normal text-gray-500">({c.products.length})</span></h3>
          {c.products.length === 0 ? <p className="px-4 py-3 text-sm text-gray-400">Sin productos.</p> : (
            <ul className="divide-y divide-gray-100">
              {c.products.map((p) => (
                <li key={p.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 text-sm ${p.active ? "" : "opacity-60"}`}>
                  {p.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.photoUrl} alt="" className="h-12 w-12 rounded-lg border object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.icon} alt="" title="Ícono de la categoría (sin foto propia)" className="h-12 w-12 rounded-lg opacity-80" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{p.name}{p.brand && <span className="text-gray-500"> · {p.brand}</span>}{!p.active && <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-semibold uppercase">inactivo</span>}</div>
                    <div className="text-xs text-gray-500">{p.presentation ?? ""}{p.moves > 0 && <> · {p.moves} movimientos</>}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {fotoPara === p.id ? (
                      <div className="w-full space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3 sm:w-auto">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <a href={buscarFoto(p)} target="_blank" rel="noreferrer" className="rounded-md bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700">🔍 Buscar foto en internet</a>
                          <span className="text-gray-500">Abrí la imagen que te guste, copiá su dirección (clic derecho → "Copiar dirección de la imagen") y pegala acá, o descargala y subila.</span>
                        </div>
                        <div className="flex flex-wrap items-end gap-2">
                          <label className="min-w-[16rem] flex-1 text-xs"><span className="mb-0.5 block text-gray-600">Dirección de la imagen</span><input value={fotoUrl} onChange={(e) => setFotoUrl(e.target.value)} placeholder="https://…/imagen.jpg" className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm" /></label>
                          <span className="pb-2 text-xs text-gray-400">o</span>
                          <AdjuntoInput label="Subir foto" allowPdf={false} value={fotoNueva} onChange={setFotoNueva} />
                        </div>
                        {fotoUrl.trim() && /^https?:\/\//i.test(fotoUrl.trim()) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={fotoUrl.trim()} alt="vista previa" className="h-20 w-20 rounded-lg border object-cover" />
                        )}
                        <div className="flex gap-2">
                          <button onClick={() => cambiarFoto(p.id)} disabled={(!fotoNueva && !fotoUrl.trim()) || busy === p.id} className="rounded-md bg-gray-900 px-3 py-1.5 text-xs text-white disabled:opacity-50">Guardar foto</button>
                          <button onClick={() => { setFotoPara(null); setFotoNueva(null); setFotoUrl(""); }} className="rounded-md border bg-white px-3 py-1.5 text-xs">Cancelar</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => { setFotoPara(p.id); setFotoUrl(""); }} className="rounded-lg border px-3 py-1 text-xs hover:bg-gray-50">{p.photoUrl ? "Cambiar foto" : "Agregar foto"}</button>
                    )}
                    <button onClick={() => patch(p.id, { active: !p.active })} disabled={busy === p.id} className="rounded-lg border px-3 py-1 text-xs hover:bg-gray-50 disabled:opacity-50">{p.active ? "Desactivar" : "Reactivar"}</button>
                    {(admin || p.moves === 0) && <BotonEliminar url={`/api/limpieza/productos/${p.id}`} confirm={`¿Eliminar "${p.name}"${p.moves ? ` y sus ${p.moves} movimientos` : ""}?`} className="px-3 py-1" />}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
