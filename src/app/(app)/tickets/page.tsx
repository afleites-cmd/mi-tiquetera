import { redirect } from "next/navigation";
import Link from "next/link";
import type { Prisma, TicketStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { byPriorityThenAge, RUBROS } from "@/lib/workflow";
import { can, filtroTicketsVisibles, homeFor } from "@/lib/permissions";
import { SemaforoBadge } from "@/components/tickets/Semaforo";
import { EstadoBadge } from "@/components/tickets/EstadoBadge";
import { TipoBadge } from "@/components/tickets/TipoBadge";
import { fmtDate, demoraTicket } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Qué ve cada rol por defecto: lo que tiene que atender. */
const DEFAULT_FILTER: Record<string, TicketStatus[] | null> = {
  SOLICITANTE: null, // sólo los propios (ver where)
  MANTENIMIENTO: ["NUEVO", "EN_PRESUPUESTACION", "RECHAZADO", "AUTORIZADO"],
  GERENTE: ["PENDIENTE_APROBACION"],
  ADMINISTRADOR: ["NUEVO", "EN_PRESUPUESTACION", "PENDIENTE_APROBACION", "RECHAZADO", "AUTORIZADO", "PENDIENTE_PAGO"],
  TESORERIA: ["PENDIENTE_PAGO"],
};

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string; tipo?: string; todos?: string; denied?: string }>;
}) {
  const user = await requireUser();
  if (homeFor(user) !== "/tickets") redirect(homeFor(user));
  const sp = await searchParams;
  const { denied } = sp;
  const veTodos = can(user, "VER_TODOS_LOS_TICKETS");

  // Pestañas por etapa
  const VISTAS: { key: string; label: string; where: Prisma.TicketWhereInput }[] = [
    { key: "mias", label: veTodos ? "Para mí" : user.locationId ? "Mi sede" : "Mis tickets", where: veTodos && DEFAULT_FILTER[user.role] ? { status: { in: DEFAULT_FILTER[user.role]! } } : {} },
    { key: "presupuesto", label: "Presupuesto", where: { status: { in: ["EN_PRESUPUESTACION", "PENDIENTE_APROBACION", "RECHAZADO"] } } },
    { key: "obra", label: "En ejecución", where: { status: { in: ["AUTORIZADO", "PENDIENTE_PAGO"] }, completedAt: null } },
    { key: "realizado", label: "Realizado", where: { completedAt: { not: null } } },
    { key: "todos", label: "Todos", where: {} },
  ];
  const vistaKey = sp.vista ?? (sp.todos ? "todos" : "mias");
  const vista = VISTAS.find((v) => v.key === vistaKey) ?? VISTAS[0];
  const tipo = sp.tipo === "OBRA" || sp.tipo === "MANTENIMIENTO" ? sp.tipo : undefined;
  const TIPOS_FILTRO = [{ key: "", label: "Todo" }, { key: "MANTENIMIENTO", label: "Mantenimiento" }, { key: "OBRA", label: "Obras" }];
  const hrefVista = (v: string, t = tipo) => { const q = new URLSearchParams(); if (v !== "mias") q.set("vista", v); if (t) q.set("tipo", t); const s = q.toString(); return s ? `/tickets?${s}` : "/tickets"; };

  const tickets = (
    await prisma.ticket.findMany({
      where: {
        ...filtroTicketsVisibles(user),
        ...vista.where,
        ...(tipo ? { type: tipo } : {}),
      },
      include: { location: true, createdBy: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    })
  ).sort(byPriorityThenAge);

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
      {denied && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">No tenés permiso para esa sección.</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Tickets</h1>
          {can(user, "CREAR_TICKETS") && (
            <Link href="/tickets/nuevo" className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
              + Nuevo ticket
            </Link>
          )}
        </div>
        <div className="-mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 pb-1 text-sm sm:mx-0 sm:w-auto sm:px-0 sm:pb-0">
          {VISTAS.map((v) => (
            <Link
              key={v.key}
              href={hrefVista(v.key)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 ${vista.key === v.key ? "bg-blue-600 text-white" : "border bg-white hover:bg-gray-50"}`}
            >
              {v.label}
            </Link>
          ))}
          <span className="mx-1 hidden border-l sm:block" />
          {TIPOS_FILTRO.map((t) => (
            <Link
              key={t.key}
              href={hrefVista(vista.key, t.key || undefined)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${(tipo ?? "") === t.key ? "bg-indigo-600 text-white" : "border bg-white hover:bg-gray-50"}`}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
            <tr>
              <th className="p-3">Urgencia</th>
              <th className="hidden p-3 sm:table-cell">Sede / Lugar</th>
              <th className="p-3">Descripción</th>
              <th className="p-3">Estado</th>
              <th className="hidden p-3 md:table-cell">Cargado</th>
              <th className="p-3">Demora</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tickets.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-gray-400">No hay tickets en esta vista.</td></tr>
            )}
            {tickets.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="p-3"><SemaforoBadge priority={t.priority} /></td>
                <td className="hidden p-3 sm:table-cell">
                  <div className="font-medium">{t.location.name}</div>
                  <div className="text-xs text-gray-500">{t.floor} · {t.specificPlace}</div>
                </td>
                <td className="p-3">
                  <Link href={`/tickets/${t.id}`} className="line-clamp-2 text-blue-700 hover:underline">{t.description}</Link>
                  <div className="text-xs text-gray-400">
                    <span className="sm:hidden">{t.location.name} · {t.specificPlace} · </span>por {t.createdBy.name}
                  </div>
                </td>
                <td className="p-3">
                  <EstadoBadge status={t.status} />
                  <div className="mt-1 text-xs text-gray-500"><TipoBadge type={t.type} size="xs" /> {RUBROS[t.rubro]}{t.completedAt && <span className="text-emerald-700"> · ✓ realizado</span>}</div>
                  {!t.completedAt && ["AUTORIZADO", "PENDIENTE_PAGO"].includes(t.status) && (
                    <div className="mt-1 flex items-center gap-2" title={`Avance de obra ${t.progress}%`}>
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-blue-500" style={{ width: `${t.progress}%` }} /></div>
                      <span className="text-[11px] font-semibold tabular-nums text-blue-700">{t.progress}%</span>
                    </div>
                  )}
                </td>
                <td className="hidden p-3 text-gray-500 md:table-cell">{fmtDate(t.createdAt)}</td>
                <td className="p-3 text-xs">
                  {(() => { const d = demoraTicket(t); return <span className={d.tono === "late" ? "font-semibold text-red-700" : d.tono === "warn" ? "font-semibold text-amber-700" : "text-gray-600"}>{d.texto}</span>; })()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
