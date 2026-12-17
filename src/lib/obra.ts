import type { Prisma } from "@/generated/prisma/client";

export const TIPOS = {
  MANTENIMIENTO: { label: "Mantenimiento", help: "Arreglo puntual: algo se rompió y se repara o reemplaza (una cerradura, una canilla)." },
  OBRA: { label: "Obra", help: "Proyecto con varias etapas: salida de emergencia, ampliación, cambio de instalación completa." },
} as const;

/**
 * Avance de obra: por etapas si hay etapas; si no, el % cargado a mano.
 * Cada etapa puede tener un peso en % (comprar la puerta 20, romper la pared 30…);
 * las etapas sin peso reparten entre sí lo que falta para llegar a 100.
 */
export function avanceDeObra(items: { doneAt: Date | null; weight?: number | null }[], manual: number) {
  if (items.length === 0) return manual;
  const pesos = pesosEfectivos(items);
  const total = pesos.reduce((s, w) => s + w, 0) || 1;
  const hecho = items.reduce((s, it, i) => s + (it.doneAt ? pesos[i] : 0), 0);
  return Math.min(100, Math.round((hecho / total) * 100));
}

/** Pesos con los que se calcula el avance (los sin peso reparten el resto hasta 100). */
export function pesosEfectivos(items: { weight?: number | null }[]) {
  const asignado = items.reduce((s, it) => s + (it.weight ?? 0), 0);
  const sinPeso = items.filter((it) => it.weight == null).length;
  const resto = Math.max(0, 100 - asignado);
  return items.map((it) => (it.weight != null ? it.weight : sinPeso ? resto / sinPeso : 0));
}

/** Suma de pesos cargados a mano (para avisar si no da 100). */
export function sumaPesos(items: { weight?: number | null }[]) {
  return items.reduce((s, it) => s + (it.weight ?? 0), 0);
}

/** Recalcula Ticket.progress a partir de las etapas y lo guarda. */
export async function recalcularAvance(tx: Prisma.TransactionClient, ticketId: string) {
  const items = await tx.workItem.findMany({ where: { ticketId } });
  if (items.length === 0) return null;
  const progress = avanceDeObra(items, 0);
  await tx.ticket.update({ where: { id: ticketId }, data: { progress } });
  return progress;
}
