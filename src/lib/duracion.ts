// Duración de los artículos en uso y consumo mensual, calculados a partir de los movimientos
// (A_USO abre unidades; TERMINADO las cierra por orden de apertura, FIFO).
import { prisma } from "./prisma";
import type { Area } from "./areas";

export interface DuracionProducto {
  productId: string;
  /** Promedio de días entre "a uso" y "terminado" (null si todavía no se terminó ninguna unidad). */
  promedioDias: number | null;
  minDias: number | null;
  maxDias: number | null;
  /** Unidades terminadas con las que se calculó el promedio. */
  muestras: number;
  /** Unidades terminadas por mes (últimos 90 días, prorrateado). */
  consumoMensual: number;
  /** Unidades en uso hoy y hace cuántos días se abrió la más vieja. */
  enUsoDesdeDias: number | null;
}

const DIA = 86400000;

/** Calcula duración y consumo por producto para una sede (o todas las sedes si locationId es null). */
export async function duracionPorProducto(opts: { area: Area; locationId: string | null }): Promise<Map<string, DuracionProducto>> {
  const moves = await prisma.cleaningMovement.findMany({
    where: { ...(opts.locationId ? { locationId: opts.locationId } : {}), type: { in: ["A_USO", "TERMINADO"] }, product: { category: { area: opts.area } } },
    orderBy: { createdAt: "asc" },
    select: { productId: true, locationId: true, type: true, quantity: true, createdAt: true },
  });
  const ahora = Date.now();
  const hace90 = ahora - 90 * DIA;
  // cola de unidades abiertas por producto+sede
  const colas = new Map<string, { t: number; n: number }[]>();
  const dur = new Map<string, number[]>();
  const term90 = new Map<string, number>();
  const primero = new Map<string, number>();
  for (const m of moves) {
    const k = `${m.productId}|${m.locationId}`;
    if (!primero.has(m.productId)) primero.set(m.productId, m.createdAt.getTime());
    const cola = colas.get(k) ?? [];
    if (m.type === "A_USO") {
      cola.push({ t: m.createdAt.getTime(), n: m.quantity });
    } else {
      let resta = m.quantity;
      if (m.createdAt.getTime() >= hace90) term90.set(m.productId, (term90.get(m.productId) ?? 0) + m.quantity);
      while (resta > 0 && cola.length) {
        const u = cola[0];
        const usa = Math.min(u.n, resta);
        const d = (m.createdAt.getTime() - u.t) / DIA;
        const arr = dur.get(m.productId) ?? [];
        for (let i = 0; i < usa; i++) arr.push(d);
        dur.set(m.productId, arr);
        u.n -= usa; resta -= usa;
        if (u.n === 0) cola.shift();
      }
    }
    colas.set(k, cola);
  }
  const out = new Map<string, DuracionProducto>();
  const ids = new Set([...dur.keys(), ...term90.keys(), ...[...colas.keys()].map((k) => k.split("|")[0])]);
  for (const id of ids) {
    const d = dur.get(id) ?? [];
    const abiertas = [...colas.entries()].filter(([k]) => k.startsWith(id + "|")).flatMap(([, c]) => c);
    const masVieja = abiertas.length ? Math.min(...abiertas.map((u) => u.t)) : null;
    // ventana real de medición: desde el primer movimiento (si tiene menos de 90 días) para no subestimar
    const desde = Math.max(primero.get(id) ?? hace90, hace90);
    const dias = Math.max(1, (ahora - desde) / DIA);
    const consumo = ((term90.get(id) ?? 0) / dias) * 30;
    out.set(id, {
      productId: id,
      promedioDias: d.length ? Math.round((d.reduce((a, b) => a + b, 0) / d.length) * 10) / 10 : null,
      minDias: d.length ? Math.round(Math.min(...d) * 10) / 10 : null,
      maxDias: d.length ? Math.round(Math.max(...d) * 10) / 10 : null,
      muestras: d.length,
      consumoMensual: Math.round(consumo * 10) / 10,
      enUsoDesdeDias: masVieja ? Math.round((ahora - masVieja) / DIA) : null,
    });
  }
  return out;
}

export function fmtDuracion(d: number | null) {
  if (d === null) return "—";
  if (d < 1) return "menos de 1 día";
  if (d < 2) return "1 día";
  if (d < 14) return `${Math.round(d)} días`;
  if (d < 60) return `${Math.round(d / 7)} sem.`;
  return `${Math.round(d / 30)} meses`;
}

/** Cantidad sugerida para el pedido del mes: consumo mensual menos lo que hay en inventario (nunca negativo). */
export function sugerido(consumoMensual: number, inventory: number) {
  return Math.max(0, Math.ceil(consumoMensual - inventory));
}
