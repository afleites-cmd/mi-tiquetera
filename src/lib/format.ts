// Formato de fechas y montos para Argentina, independiente de la zona horaria del servidor.
export const TZ = "America/Argentina/Buenos_Aires";

export const fmtDate = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("es-AR", { timeZone: TZ }) : "—";

/** Para columnas DATE (sin hora): se formatean en UTC para no correr un día. */
export const fmtDateOnly = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "—";

export const fmtDateTime = (d: Date | string) =>
  new Date(d).toLocaleString("es-AR", { timeZone: TZ, dateStyle: "short", timeStyle: "short" });

export const ars = (n: number) =>
  n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

/** Días enteros entre dos fechas (b - a); b por defecto = ahora. */
export function diasEntre(a: Date | string, b: Date | string = new Date()): number {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

/** "hoy", "1 día", "12 días". */
export function fmtDias(n: number): string {
  return n === 0 ? "hoy" : n === 1 ? "1 día" : `${n} días`;
}

/** Texto de demora para un ticket: abierto hace N / resuelto en N (+ atraso vs. estimada). */
export function demoraTicket(t: { createdAt: Date | string; completedAt?: Date | string | null; estimatedEndDate?: Date | string | null }): {
  texto: string;
  tono: "ok" | "warn" | "late";
} {
  if (t.completedAt) {
    const n = diasEntre(t.createdAt, t.completedAt);
    return { texto: n === 0 ? "resuelto el mismo día" : `resuelto en ${fmtDias(n)}`, tono: "ok" };
  }
  const abierto = diasEntre(t.createdAt);
  if (t.estimatedEndDate) {
    const atraso = diasEntre(t.estimatedEndDate); // 0 si aún no venció
    const vencida = new Date(t.estimatedEndDate).getTime() < Date.now() - 86_400_000 * 0.5;
    if (vencida && atraso > 0) return { texto: `abierto hace ${fmtDias(abierto)} · atrasado ${fmtDias(atraso)}`, tono: "late" };
  }
  return { texto: `abierto hace ${fmtDias(abierto)}`, tono: abierto >= 15 ? "warn" : "ok" };
}
