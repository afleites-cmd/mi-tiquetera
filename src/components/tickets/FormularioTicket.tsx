"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Priority, Rubro, TicketType } from "@/generated/prisma/enums";
import { TIPOS } from "@/lib/obra";
import { RUBROS, RUBRO_KEYS } from "@/lib/workflow";
import { SemaforoSelector } from "./Semaforo";
import { uploadFile } from "@/lib/upload-client";
import { AdjuntoInput } from "@/components/ui/AdjuntoInput";

export function FormularioTicket({ locations, sedeFija = false }: { locations: { id: string; name: string }[]; sedeFija?: boolean }) {
  const router = useRouter();
  const [locationId, setLocationId] = useState(locations[0]?.id ?? "");
  const [floor, setFloor] = useState("");
  const [specificPlace, setSpecificPlace] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("VERDE");
  const [rubro, setRubro] = useState<Rubro>("OTRO");
  const [type, setType] = useState<TicketType>("MANTENIMIENTO");
  const [etapas, setEtapas] = useState<{ title: string; weight: string }[]>([{ title: "", weight: "" }]);
  const sumaPesos = etapas.reduce((s, e) => s + (Number(e.weight) || 0), 0);
  const [estimatedEndDate, setEstimatedEndDate] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const photoUrl = photo ? await uploadFile(photo) : undefined;
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationId, floor, specificPlace, description, priority, rubro, type, estimatedEndDate: estimatedEndDate || undefined, photoUrl,
          etapas: type === "OBRA" ? etapas.filter((e) => e.title.trim()).map((e) => ({ title: e.title.trim(), weight: e.weight ? Number(e.weight) : null })) : undefined,
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo crear el ticket.");
      const t = await res.json();
      router.push(`/tickets/${t.id}`);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200";
  const label = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className={label} htmlFor="loc">Sede</label>
          {sedeFija ? (
            <div className={`${input} bg-gray-50 text-gray-800`} title="Tu usuario está asignado a esta sede">{locations[0]?.name}</div>
          ) : (
            <select id="loc" value={locationId} onChange={(e) => setLocationId(e.target.value)} className={input} required>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          )}
        </div>
        <div>
          <label className={label} htmlFor="floor">Piso</label>
          <input id="floor" required value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="PB, 1°, 2°…" className={input} />
        </div>
        <div>
          <label className={label} htmlFor="place">Lugar específico</label>
          <input id="place" required value={specificPlace} onChange={(e) => setSpecificPlace(e.target.value)} placeholder="Baño, consultorio 3…" className={input} />
        </div>
      </div>

      <fieldset>
        <legend className={label}>¿Qué es?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(TIPOS) as TicketType[]).map((k) => (
            <label key={k} className={`flex cursor-pointer gap-3 rounded-lg border p-3 text-sm ${type === k ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200" : "border-gray-300 hover:bg-gray-50"}`}>
              <input type="radio" name="type" value={k} checked={type === k} onChange={() => setType(k)} className="mt-0.5" />
              <span><span className="font-semibold text-gray-900">{TIPOS[k].label}</span><br /><span className="text-xs text-gray-600">{TIPOS[k].help}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className={label} htmlFor="desc">{type === "OBRA" ? "¿Qué obra hay que hacer?" : "¿Qué pasa?"}</label>
        <textarea id="desc" required minLength={5} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className={input} placeholder="Describí el problema con el mayor detalle posible." />
      </div>

      {type === "OBRA" && (
        <div>
          <span className={label}>Etapas de la obra, en orden, y qué % de la obra representa cada una</span>
          <div className="space-y-2">
            {etapas.map((e, i) => (
              <div key={i} className="flex gap-2">
                <input value={e.title} onChange={(ev) => setEtapas(etapas.map((x, j) => (j === i ? { ...x, title: ev.target.value } : x)))} placeholder={["Escalera", "Abrir la pared para la puerta", "Comprar y colocar la puerta", "Levantar pared", "Terminación"][i] ?? "Etapa"} className={input} />
                <div className="relative w-24 shrink-0">
                  <input type="number" min={1} max={100} value={e.weight} onChange={(ev) => setEtapas(etapas.map((x, j) => (j === i ? { ...x, weight: ev.target.value } : x)))} placeholder="%" className={`${input} pr-6`} aria-label="Porcentaje de la obra" />
                  <span className="pointer-events-none absolute right-2 top-2 text-sm text-gray-400">%</span>
                </div>
                <button type="button" onClick={() => setEtapas(etapas.length > 1 ? etapas.filter((_, j) => j !== i) : [{ title: "", weight: "" }])} className="px-2 text-gray-400 hover:text-red-600" title="Quitar">✕</button>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setEtapas([...etapas, { title: "", weight: "" }])} className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-gray-50">+ Agregar etapa</button>
            <span className={`text-xs ${sumaPesos === 0 || sumaPesos === 100 ? "text-gray-500" : "text-amber-700"}`}>
              {sumaPesos === 0 ? "Sin porcentajes, todas las etapas pesan igual." : sumaPesos === 100 ? "Los porcentajes suman 100 %." : `Los porcentajes suman ${sumaPesos} % (las etapas sin % reparten el resto).`}
            </span>
          </div>
        </div>
      )}

      <fieldset>
        <legend className={label}>Urgencia</legend>
        <SemaforoSelector value={priority} onChange={setPriority} />
      </fieldset>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={label} htmlFor="rubro">Rubro</label>
          <select id="rubro" value={rubro} onChange={(e) => setRubro(e.target.value as Rubro)} className={input}>
            {RUBRO_KEYS.map((r) => <option key={r} value={r}>{RUBROS[r]}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="eta">Fecha estimada de finalización (opcional)</label>
          <input id="eta" type="date" value={estimatedEndDate} onChange={(e) => setEstimatedEndDate(e.target.value)} className={input} />
        </div>
      </div>

      <AdjuntoInput label="Foto del problema (opcional)" value={photo} onChange={setPhoto} allowPdf={false} />

      {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 sm:w-auto sm:py-2">
          {busy ? "Creando…" : "Crear ticket"}
        </button>
      </div>
    </form>
  );
}
