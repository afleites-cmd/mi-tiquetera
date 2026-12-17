// Resumen de refacciones por sede (réplica calculada de la planilla "Refacciones por sede").
//
// Definiciones (por mes de carga del ticket):
//  - Cargadas   : tickets creados en el mes.
//  - Realizadas : con fecha de trabajo realizado (completedAt), sea cual sea el estado de pago.
//  - Pendientes : cargadas - realizadas.
//  - Monto aprobado : suma de presupuestos APROBADOS de esos tickets.
//  - Monto pagado   : suma de pagos registrados sobre facturas de esos tickets.
//  - Saldo a pagar  : aprobado - pagado.
import { prisma } from "./prisma";

export interface FilaResumen {
  sede: string;
  cargadas: number;
  obras: number;
  realizadas: number;
  pendientes: number;
  aprobado: number;
  pagado: number;
  saldo: number;
}

export interface Resumen {
  year: number;
  month: number; // 1-12
  filas: FilaResumen[];
  total: FilaResumen;
  detalle: DetalleTicket[];
}

export interface DetalleTicket {
  id: string;
  sede: string;
  fecha: Date;
  descripcion: string;
  rubro: string;
  tipo: string;
  proveedor: string | null;
  aprobado: number;
  pagado: number;
  realizado: Date | null;
  estimado: Date | null;
  estado: string;
}

export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

export async function resumenPorSede(year: number, month: number): Promise<Resumen> {
  const desde = new Date(Date.UTC(year, month - 1, 1, 3)); // 00:00 Argentina = 03:00 UTC
  const hasta = new Date(Date.UTC(year, month, 1, 3));

  const [sedes, tickets] = await Promise.all([
    prisma.location.findMany({ orderBy: { name: "asc" } }),
    prisma.ticket.findMany({
      where: { createdAt: { gte: desde, lt: hasta } },
      include: {
        location: true,
        quotes: { include: { advances: true, invoice: { include: { payments: true } } } },
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const porSede = new Map<string, FilaResumen>();
  for (const s of sedes) porSede.set(s.name, { sede: s.name, cargadas: 0, obras: 0, realizadas: 0, pendientes: 0, aprobado: 0, pagado: 0, saldo: 0 });

  const detalle: DetalleTicket[] = [];
  for (const t of tickets) {
    const f = porSede.get(t.location.name) ?? porSede.set(t.location.name, { sede: t.location.name, cargadas: 0, obras: 0, realizadas: 0, pendientes: 0, aprobado: 0, pagado: 0, saldo: 0 }).get(t.location.name)!;
    const aprobadas = t.quotes.filter((q) => q.status === "APROBADO");
    const aprobado = aprobadas.reduce((s, q) => s + q.amount.toNumber(), 0);
    const pagado = t.quotes.reduce((s, q) => s + q.advances.reduce((a, x) => a + x.amount.toNumber(), 0) + (q.invoice?.payments.reduce((a, p) => a + p.amountPaid.toNumber(), 0) ?? 0), 0);
    f.cargadas++;
    if (t.type === "OBRA") f.obras++;
    if (t.completedAt) f.realizadas++; else f.pendientes++;
    f.aprobado += aprobado;
    f.pagado += pagado;
    f.saldo = f.aprobado - f.pagado;
    detalle.push({
      id: t.id, sede: t.location.name, fecha: t.createdAt, descripcion: t.description, rubro: t.rubro, tipo: t.type,
      proveedor: aprobadas.map((q) => q.supplier).join(" / ") || null,
      aprobado, pagado, realizado: t.completedAt, estimado: t.estimatedEndDate, estado: t.status,
    });
  }

  const filas = [...porSede.values()];
  const total = filas.reduce(
    (a, f) => ({ sede: "Total", cargadas: a.cargadas + f.cargadas, obras: a.obras + f.obras, realizadas: a.realizadas + f.realizadas, pendientes: a.pendientes + f.pendientes, aprobado: a.aprobado + f.aprobado, pagado: a.pagado + f.pagado, saldo: a.saldo + f.saldo }),
    { sede: "Total", cargadas: 0, obras: 0, realizadas: 0, pendientes: 0, aprobado: 0, pagado: 0, saldo: 0 },
  );
  return { year, month, filas, total, detalle };
}
