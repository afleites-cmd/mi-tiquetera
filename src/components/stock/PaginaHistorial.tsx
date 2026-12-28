import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { sedesVisibles, MOVIMIENTOS, esCompras, pedidosPendientesCompras } from "@/lib/limpieza";
import { AREAS, type Area } from "@/lib/limpieza";
import { NavLimpieza } from "@/components/limpieza/NavLimpieza";
import { fmtDateTime } from "@/lib/format";
import { duracionPorProducto, fmtDuracion, sugerido } from "@/lib/duracion";
import { BotonEliminar } from "@/components/ui/BotonEliminar";
import { isAdmin } from "@/lib/permissions";


export async function PaginaHistorial({ area, searchParams }: { area: Area; searchParams: Promise<{ sede?: string; tab?: string }> }) {
  const A = AREAS[area];
  const user = await requirePermission(A.permiso);
  const sp = await searchParams;
  const sedes = await sedesVisibles(user);
  // Compras/gerencia pueden ver todas las sedes juntas (sede=todas); el personal de limpieza, sólo la suya.
  const todas = sp.sede === "todas" && esCompras(user);
  const sede = todas ? undefined : (sedes.find((s) => s.id === sp.sede) ?? sedes.find((s) => s.id === user.locationId) ?? (esCompras(user) ? undefined : sedes[0]));
  const verTodas = todas || (!sede && esCompras(user));
  const idsVisibles = sedes.map((s) => s.id);
  const filtroSede = verTodas ? { locationId: { in: idsVisibles } } : sede ? { locationId: sede.id } : { locationId: "" };
  const filtroArea = { product: { category: { area } } };
  const tab = sp.tab === "cambios" ? "cambios" : sp.tab === "duracion" ? "duracion" : "movimientos";
  const duracion = tab === "duracion" ? await duracionPorProducto({ area, locationId: verTodas ? null : (sede?.id ?? null) }) : new Map();
  const productosDur = tab === "duracion"
    ? await prisma.cleaningProduct.findMany({ where: { id: { in: [...duracion.keys()] } }, include: { category: true, stocks: verTodas ? true : { where: { locationId: sede?.id ?? "" } } }, orderBy: [{ category: { order: "asc" } }, { name: "asc" }] })
    : [];
  const cambios = tab === "cambios"
    ? await prisma.cleaningAudit.findMany({
        where: verTodas ? {} : { OR: [filtroSede, { locationId: null }] },
        orderBy: { createdAt: "desc" }, take: 300, include: { user: { select: { name: true } } },
      })
    : [];
  const moves = await prisma.cleaningMovement.findMany({
    where: { ...filtroSede, ...filtroArea },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { product: { include: { category: true } }, user: { select: { name: true } }, location: { select: { name: true } } },
  });
  const sedeQ = verTodas ? "todas" : (sede?.id ?? "");
  const hace24h = Date.now() - 24 * 3600 * 1000;
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <NavLimpieza area={area} activa="historial" sedeId={sede?.id} compras={esCompras(user)} pendientes={await pedidosPendientesCompras(user, area)} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Historial</h1>
          <p className="text-sm text-gray-500">{verTodas ? "Todas las sedes" : sede?.name ?? "—"} · últimos {tab === "cambios" ? cambios.length : moves.length}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {sedes.length > 1 && (
            <form className="flex items-center gap-2">
              <input type="hidden" name="tab" value={tab} />
              <select name="sede" defaultValue={sedeQ} className="rounded-lg border border-gray-300 px-3 py-1.5">
                {esCompras(user) && <option value="todas">Todas las sedes</option>}
                {sedes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button className="rounded-lg border px-3 py-1.5 hover:bg-gray-50">Ver</button>
            </form>
          )}
          <Link href={`/${A.slug}/historial?sede=${sedeQ}`} className={`rounded-full px-3 py-1.5 ${tab === "movimientos" ? "bg-gray-900 text-white" : "border bg-white hover:bg-gray-50"}`}>Movimientos de stock</Link>
          <Link href={`/${A.slug}/historial?sede=${sedeQ}&tab=duracion`} className={`rounded-full px-3 py-1.5 ${tab === "duracion" ? "bg-gray-900 text-white" : "border bg-white hover:bg-gray-50"}`}>Duración y consumo</Link>
          <Link href={`/${A.slug}/historial?sede=${sedeQ}&tab=cambios`} className={`rounded-full px-3 py-1.5 ${tab === "cambios" ? "bg-gray-900 text-white" : "border bg-white hover:bg-gray-50"}`}>Cambios</Link>
        </div>
      </div>
      {tab === "duracion" && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500">Cuánto dura cada artículo desde que se abre (<em>pasar a uso</em>) hasta que se termina, y cuántas unidades se consumen por mes (últimos 90 días). El sugerido es el consumo mensual menos lo que hay en inventario.</p>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
                <tr><th className="p-3">Producto</th><th className="p-3 text-right">Dura en uso (prom.)</th><th className="p-3 text-right">Mín – máx</th><th className="p-3 text-right">Unidades medidas</th><th className="p-3 text-right">Consumo / mes</th><th className="p-3 text-right">Inventario</th><th className="p-3 text-right">Sugerido pedir</th><th className="p-3 text-right">Abierto hace</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {productosDur.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-gray-400">Todavía no hay unidades terminadas: cuando se marque “Terminado”, acá aparece la duración.</td></tr>}
                {productosDur.map((p) => {
                  const d = duracion.get(p.id)!;
                  const inv = p.stocks.reduce((a, s) => a + s.inventory, 0);
                  const alerta = d.enUsoDesdeDias !== null && d.promedioDias !== null && d.enUsoDesdeDias > d.promedioDias * 1.5;
                  return (
                    <tr key={p.id}>
                      <td className="p-3"><div className="font-medium">{p.name}{p.brand && <span className="text-gray-500"> · {p.brand}</span>}</div><div className="text-xs text-gray-500">{p.category.name}</div></td>
                      <td className="p-3 text-right font-semibold tabular-nums">{fmtDuracion(d.promedioDias)}</td>
                      <td className="p-3 text-right tabular-nums text-gray-500">{d.muestras ? `${fmtDuracion(d.minDias)} – ${fmtDuracion(d.maxDias)}` : "—"}</td>
                      <td className="p-3 text-right tabular-nums text-gray-500">{d.muestras}</td>
                      <td className="p-3 text-right tabular-nums">{d.consumoMensual || "—"}</td>
                      <td className="p-3 text-right tabular-nums text-gray-500">{inv}</td>
                      <td className="p-3 text-right tabular-nums font-semibold text-blue-700">{d.consumoMensual ? sugerido(d.consumoMensual, inv) : "—"}</td>
                      <td className={`p-3 text-right tabular-nums ${alerta ? "font-semibold text-amber-700" : "text-gray-500"}`}>{d.enUsoDesdeDias !== null ? `${d.enUsoDesdeDias} d${alerta ? " ⚠" : ""}` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {tab === "cambios" && (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
              <tr><th className="p-3">Fecha</th><th className="p-3">Qué</th><th className="p-3">Detalle</th><th className="p-3">Quién</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cambios.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-gray-400">Sin cambios registrados.</td></tr>}
              {cambios.map((c) => (
                <tr key={c.id}>
                  <td className="whitespace-nowrap p-3 text-gray-600">{fmtDateTime(c.createdAt)}</td>
                  <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.action === "baja" || c.action === "anulacion" ? "bg-red-100 text-red-800" : c.action === "alta" ? "bg-emerald-100 text-emerald-800" : c.action === "estado" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"}`}>{c.entity} · {c.action}</span></td>
                  <td className="p-3 text-gray-800">{c.summary}</td>
                  <td className="p-3 text-gray-600">{c.user.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === "movimientos" && <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
            <tr><th className="p-3">Fecha</th>{verTodas && <th className="p-3">Sede</th>}<th className="p-3">Producto</th><th className="p-3">Movimiento</th><th className="p-3 text-right">Cantidad</th><th className="p-3">Quién</th><th className="p-3">Nota</th><th className="p-3"></th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {moves.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-gray-400">Sin movimientos todavía.</td></tr>}
            {moves.map((m) => (
              <tr key={m.id}>
                <td className="whitespace-nowrap p-3 text-gray-600">{fmtDateTime(m.createdAt)}</td>
                {verTodas && <td className="p-3 font-medium text-gray-700">{m.location.name}</td>}
                <td className="p-3"><div className="font-medium">{m.product.name}{m.product.brand && <span className="text-gray-500"> · {m.product.brand}</span>}</div><div className="text-xs text-gray-500">{m.product.category.name}</div></td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${MOVIMIENTOS[m.type].color}`}>{MOVIMIENTOS[m.type].label}</span></td>
                <td className="p-3 text-right font-semibold tabular-nums">{m.type === "AJUSTE" && m.quantity > 0 ? "+" : ""}{m.quantity}</td>
                <td className="p-3 text-gray-600">{m.user.name}</td>
                <td className="p-3 text-gray-500">{m.note ?? ""}</td>
                <td className="p-3 text-right">
                  {(isAdmin(user) || (m.userId === user.id && m.createdAt.getTime() > hace24h)) && (
                    <BotonEliminarMovimiento id={m.id} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
    </main>
  );
}

function BotonEliminarMovimiento({ id }: { id: string }) {
  return <BotonEliminar url="/api/limpieza/movimientos" label="Anular" confirm="¿Anular este movimiento? El stock vuelve a como estaba." body={{ id }} className="px-2 py-0.5" />;
}
