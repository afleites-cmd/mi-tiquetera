import type { SessionUser } from "./auth";
import type { Prisma } from "@/generated/prisma/client";
import { can, isAdmin } from "./permissions";
import { HttpError } from "./tickets";
import { prisma } from "./prisma";

export { AREAS, areaDeSlug, esArea, type Area } from "./areas";
import { AREAS, type Area } from "./areas";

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

export function veArea(user: SessionUser, area: Area) {
  return isAdmin(user) || can(user, AREAS[area].permiso);
}
export function assertLimpieza(user: SessionUser, area: Area = "LIMPIEZA") {
  if (!veArea(user, area)) throw new HttpError(403, `No tenés acceso al ${AREAS[area].stock.toLowerCase()}`);
}
/** Área de un producto (por su categoría). */
export async function areaDeProducto(productId: string): Promise<Area> {
  const p = await prisma.cleaningProduct.findUnique({ where: { id: productId }, select: { category: { select: { area: true } } } });
  if (!p) throw new HttpError(404, "Producto no encontrado");
  return p.category.area;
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

/** Quién puede ingresar/ajustar stock, crear productos y cargar facturas: compras/gerencia/admin. El rol Limpieza sólo consume (a uso → terminado) y arma pedidos. */
export function gestionaStock(user: SessionUser) {
  return esCompras(user);
}
export function assertGestionaStock(user: SessionUser, area: Area = "LIMPIEZA") {
  if (!gestionaStock(user)) throw new HttpError(403, `${AREAS[area].quien} no puede ingresar ni ajustar stock: eso lo hace compras al entregar el pedido o cargar la factura`);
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

/** Registra un cambio en el historial del módulo (dentro de la transacción si se pasa tx). */
export async function auditar(
  tx: Pick<Prisma.TransactionClient, "cleaningAudit">,
  data: { entity: "producto" | "categoria" | "pedido" | "movimiento"; entityId: string; action: "alta" | "cambio" | "baja" | "estado" | "anulacion"; summary: string; before?: unknown; after?: unknown; locationId?: string | null; userId: string },
) {
  await tx.cleaningAudit.create({
    data: {
      entity: data.entity, entityId: data.entityId, action: data.action, summary: data.summary, locationId: data.locationId ?? null, userId: data.userId,
      before: data.before === undefined ? undefined : (JSON.parse(JSON.stringify(data.before)) as Prisma.InputJsonValue),
      after: data.after === undefined ? undefined : (JSON.parse(JSON.stringify(data.after)) as Prisma.InputJsonValue),
    },
  });
}

/** Pedidos enviados o comprados sin entregar (para el contador de la pestaña Compras). */
export async function pedidosPendientesCompras(user: SessionUser, area: Area = "LIMPIEZA") {
  if (!esCompras(user)) return 0;
  return prisma.cleaningOrder.count({ where: { area, status: { in: ["ENVIADO", "COMPRADO"] } } });
}
