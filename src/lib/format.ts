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
