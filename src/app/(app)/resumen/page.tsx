import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { MESES, resumenPorSede } from "@/lib/resumen";
import { RUBROS } from "@/lib/workflow";
import { ars, fmtDate, fmtDateOnly, demoraTicket } from "@/lib/format";
import { ESTADO } from "@/components/tickets/EstadoBadge";
import type { Rubro, TicketStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

function mesActual() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Argentina/Buenos_Aires" }));
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

export default async function ResumenPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  await requirePermission("VER_TODOS_LOS_TICKETS");
  const { m } = await searchParams;
  const now = mesActual();
  const [y, mo] = (m ?? `${now.year}-${String(now.month).padStart(2, "0")}`).split("-").map(Number);
  const r = await resumenPorSede(y, mo);

  const prev = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
  const key = `${y}-${String(mo).padStart(2, "0")}`;

  const th = "p-3 text-xs font-semibold uppercase text-gray-600";
  const num = "p-3 text-right tabular-nums";

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Resumen de refacciones por sede</h1>
          <p className="text-sm text-gray-500">Por mes de carga del ticket. "Realizadas" = trabajo marcado como hecho, independiente del pago.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/resumen?m=${prev}`} className="rounded-lg border bg-white px-3 py-1.5 text-sm hover:bg-gray-50">‹</Link>
          <span className="min-w-[10rem] text-center font-semibold">{MESES[mo - 1]} {y}</span>
          <Link href={`/resumen?m=${next}`} className="rounded-lg border bg-white px-3 py-1.5 text-sm hover:bg-gray-50">›</Link>
          <a href={`/api/resumen?m=${key}`} className="ml-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">Exportar Excel</a>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className={th}>Sede</th>
              <th className={`${th} text-right`}>Cargadas</th>
              <th className={`${th} text-right`}>De ellas, obras</th>
              <th className={`${th} text-right`}>Realizadas</th>
              <th className={`${th} text-right`}>Pendientes</th>
              <th className={`${th} text-right`}>Monto aprobado</th>
              <th className={`${th} text-right`}>Monto pagado</th>
              <th className={`${th} text-right`}>Saldo a pagar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {r.filas.map((f) => (
              <tr key={f.sede} className={f.cargadas === 0 ? "text-gray-400" : ""}>
                <td className="p-3 font-medium">{f.sede}</td>
                <td className={num}>{f.cargadas}</td>
                <td className={num}>{f.obras}</td>
                <td className={num}>{f.realizadas}</td>
                <td className={`${num} ${f.pendientes ? "font-semibold text-amber-700" : ""}`}>{f.pendientes}</td>
                <td className={num}>{ars(f.aprobado)}</td>
                <td className={num}>{ars(f.pagado)}</td>
                <td className={`${num} ${f.saldo ? "font-semibold text-red-700" : ""}`}>{ars(f.saldo)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-gray-300 bg-gray-50 font-bold">
            <tr>
              <td className="p-3">Total</td>
              <td className={num}>{r.total.cargadas}</td>
              <td className={num}>{r.total.obras}</td>
              <td className={num}>{r.total.realizadas}</td>
              <td className={num}>{r.total.pendientes}</td>
              <td className={num}>{ars(r.total.aprobado)}</td>
              <td className={num}>{ars(r.total.pagado)}</td>
              <td className={num}>{ars(r.total.saldo)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Detalle del mes ({r.detalle.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className={th}>Sede</th>
                <th className={th}>Fecha</th>
                <th className={th}>Refacción</th>
                <th className={th}>Tipo</th>
                <th className={th}>Rubro</th>
                <th className={th}>Ejecuta</th>
                <th className={`${th} text-right`}>Aprobado</th>
                <th className={`${th} text-right`}>Pagado</th>
                <th className={th}>Realizado</th>
                <th className={th}>Demora</th>
                <th className={th}>Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {r.detalle.length === 0 && <tr><td colSpan={10} className="p-6 text-center text-gray-400">Sin tickets en este mes.</td></tr>}
              {r.detalle.map((d) => (
                <tr key={d.id}>
                  <td className="p-3">{d.sede}</td>
                  <td className="p-3 text-gray-500">{fmtDate(d.fecha)}</td>
                  <td className="p-3"><Link href={`/tickets/${d.id}`} className="text-blue-700 hover:underline">{d.descripcion}</Link></td>
                  <td className="p-3">{d.tipo === "OBRA" ? "Obra" : "Mantenimiento"}</td>
                  <td className="p-3">{RUBROS[d.rubro as Rubro]}</td>
                  <td className="p-3">{d.proveedor ?? "—"}</td>
                  <td className={num}>{d.aprobado ? ars(d.aprobado) : "—"}</td>
                  <td className={num}>{d.pagado ? ars(d.pagado) : "—"}</td>
                  <td className="p-3">{d.realizado ? <span className="text-emerald-700">✓ {fmtDate(d.realizado)}</span> : d.estimado ? <span className="text-gray-500">est. {fmtDateOnly(d.estimado)}</span> : "—"}</td>
                  <td className="p-3 text-xs">
                    {(() => { const x = demoraTicket({ createdAt: d.fecha, completedAt: d.realizado, estimatedEndDate: d.estimado }); return <span className={x.tono === "late" ? "font-semibold text-red-700" : x.tono === "warn" ? "font-semibold text-amber-700" : "text-gray-600"}>{x.texto}</span>; })()}
                  </td>
                  <td className="p-3 text-xs">{ESTADO[d.estado as TicketStatus].label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
