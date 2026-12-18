import type { SessionUser } from "./auth";
import { can, isAdmin } from "./permissions";
import { HttpError } from "./tickets";
import { prisma } from "./prisma";

export const MOVIMIENTOS = {
  INGRESO: { label: "Ingreso al inventario", short: "Ingreso", color: "bg-blue-100 text-blue-800" },
  A_USO: { label: "Pasó a uso", short: "A uso", color: "bg-amber-100 text-amber-800" },
  TERMINADO: { label: "Terminado", short: "Terminado", color: "bg-gray-200 text-gray-700" },
  AJUSTE: { label: "Ajuste de inventario", short: "Ajuste", color: "bg-purple-100 text-purple-800" },
} as const;

/** Sedes que puede ver: la propia si es personal de limpieza con sede; todas si no tiene sede fija o administra. */
export async function sedesVisibles(user: SessionUser) {
  const todas = await prisma.location.findMany({ orderBy: { name: "asc" } });
  if (user.locationId && !isAdmin(user) && !can(user, "VER_TODOS_LOS_TICKETS")) {
    return todas.filter((l) => l.id === user.locationId);
  }
  return todas;
}

export function assertLimpieza(user: SessionUser) {
  if (!can(user, "VER_LIMPIEZA") && !isAdmin(user)) throw new HttpError(403, "No tenés acceso al stock de limpieza");
}

export async function assertSede(user: SessionUser, locationId: string) {
  const sedes = await sedesVisibles(user);
  if (!sedes.some((s) => s.id === locationId)) throw new HttpError(403, "No podés operar el stock de esa sede");
}

/** Inicio del mes actual en Buenos Aires (para "terminados este mes"). */
export function inicioMes(d = new Date()) {
  const ba = new Date(d.toLocaleString("en-US", { timeZone: "America/Argentina/Buenos_Aires" }));
  const first = new Date(Date.UTC(ba.getFullYear(), ba.getMonth(), 1, 3, 0, 0)); // 00:00 -03
  return first;
}

/** Quién consolida y compra (ve todas las sedes): admin, gerente, compras/mantenimiento. */
export function esCompras(user: SessionUser) {
  return isAdmin(user) || can(user, "VER_TODOS_LOS_TICKETS");
}

export const ESTADOS_PEDIDO = {
  BORRADOR: { label: "Borrador", color: "bg-gray-100 text-gray-700" },
  ENVIADO: { label: "Enviado a compras", color: "bg-blue-100 text-blue-800" },
  COMPRADO: { label: "Comprado", color: "bg-amber-100 text-amber-800" },
  ENTREGADO: { label: "Entregado", color: "bg-emerald-100 text-emerald-800" },
} as const;

/** Mes actual "YYYY-MM" en Buenos Aires. */
export function mesActual(d = new Date()) {
  const ba = new Date(d.toLocaleString("en-US", { timeZone: "America/Argentina/Buenos_Aires" }));
  return `${ba.getFullYear()}-${String(ba.getMonth() + 1).padStart(2, "0")}`;
}

export function labelMes(m: string) {
  const [y, mm] = m.split("-").map(Number);
  return new Date(Date.UTC(y, mm - 1, 15)).toLocaleDateString("es-AR", { month: "long", year: "numeric", timeZone: "UTC" });
}
