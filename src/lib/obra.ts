import type { Prisma } from "@/generated/prisma/client";

export const TIPOS = {
  MANTENIMIENTO: { label: "Mantenimiento", help: "Arreglo puntual: algo se rompió y se repara o reemplaza (una cerradura, una canilla)." },
  OBRA: { label: "Obra", help: "Proyecto con varias etapas: salida de emergencia, ampliación, cambio de instalación completa." },
} as const;

/** Avance de obra: por etapas tildadas si hay etapas; si no, el % cargado a mano. */
export function avanceDeObra(items: { doneAt: Date | null }[], manual: number) {
  if (items.length === 0) return manual;
  return Math.round((items.filter((i) => i.doneAt).length / items.length) * 100);
}

/** Recalcula Ticket.progress a partir de las etapas y lo guarda. */
export async function recalcularAvance(tx: Prisma.TransactionClient, ticketId: string) {
  const items = await tx.workItem.findMany({ where: { ticketId } });
  if (items.length === 0) return null;
  const progress = avanceDeObra(items, 0);
  await tx.ticket.update({ where: { id: ticketId }, data: { progress } });
  return progress;
}
