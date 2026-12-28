// Permisos individuales. El rol fija los tildes iniciales; el Gerente los ajusta por usuario.
import { Permission, Role } from "@/generated/prisma/enums";

export const PERMISSIONS: { key: Permission; label: string; hint: string }[] = [
  { key: "CREAR_TICKETS", label: "Crear tickets", hint: "Reportar problemas de mantenimiento" },
  { key: "CARGAR_PRESUPUESTOS", label: "Cargar presupuestos", hint: "Subir presupuestos y enviarlos a aprobación" },
  { key: "APROBAR_PRESUPUESTOS", label: "Aprobar presupuestos", hint: "Aprobar o rechazar presupuestos" },
  { key: "CARGAR_FACTURAS", label: "Cargar facturas", hint: "Subir la factura de un presupuesto aprobado" },
  { key: "REGISTRAR_PAGOS", label: "Registrar pagos", hint: "Marcar facturas como pagadas con comprobante" },
  { key: "VER_TESORERIA", label: "Ver Tesorería", hint: "Panel de vencimientos y pagos" },
  { key: "CAMBIAR_URGENCIA", label: "Cambiar urgencia", hint: "Modificar el semáforo de un ticket" },
  { key: "VER_TODOS_LOS_TICKETS", label: "Ver todos los tickets", hint: "Si no, sólo ve los que creó" },
  { key: "ADMINISTRAR_USUARIOS", label: "Administrar usuarios", hint: "Crear usuarios, roles, permisos y contraseñas" },
  { key: "VER_LIMPIEZA", label: "Stock de limpieza", hint: "Ver y mover el stock de productos de limpieza" },
  { key: "VER_PAPELERIA", label: "Stock de papelería", hint: "Ver y mover el stock de artículos de papelería (recepciones)" },
];

export const ALL_PERMISSIONS: Permission[] = PERMISSIONS.map((p) => p.key);

/** Tildes iniciales por rol. */
export const ROLE_DEFAULTS: Record<Role, Permission[]> = {
  SOLICITANTE: ["CREAR_TICKETS"],
  MANTENIMIENTO: ["CREAR_TICKETS", "CARGAR_PRESUPUESTOS", "CARGAR_FACTURAS", "CAMBIAR_URGENCIA", "VER_TODOS_LOS_TICKETS", "VER_LIMPIEZA", "VER_PAPELERIA"],
  LIMPIEZA: ["VER_LIMPIEZA"],
  RECEPCION: ["CREAR_TICKETS", "VER_PAPELERIA"],
  TESORERIA: ["CREAR_TICKETS", "REGISTRAR_PAGOS", "VER_TESORERIA", "VER_TODOS_LOS_TICKETS"],
  GERENTE: ALL_PERMISSIONS,
  ADMINISTRADOR: ALL_PERMISSIONS,
};

export interface HasPermissions {
  permissions: Permission[];
}

export function can(user: HasPermissions, perm: Permission): boolean {
  return user.permissions.includes(perm);
}

/** Quien administra usuarios actúa como administrador general (puede eliminar cualquier cosa). */
export function isAdmin(user: HasPermissions): boolean {
  return user.permissions.includes("ADMINISTRAR_USUARIOS");
}

/** Pantalla de inicio según permisos: el personal de limpieza va directo a su apartado. */
export function homeFor(user: HasPermissions): string {
  if (!can(user, "CREAR_TICKETS") && !can(user, "VER_TODOS_LOS_TICKETS")) {
    if (can(user, "VER_LIMPIEZA")) return "/limpieza";
    if (can(user, "VER_PAPELERIA")) return "/papeleria";
  }
  return "/tickets";
}

/** Si el usuario tiene sede asignada y no ve todos los tickets, sus tickets quedan fijados a esa sede. */
export function sedeFijaTickets(user: HasPermissions & { locationId?: string | null }): string | null {
  if (!user.locationId) return null;
  if (isAdmin(user) || can(user, "VER_TODOS_LOS_TICKETS")) return null;
  return user.locationId;
}

/** Filtro de tickets visibles: todos, los de su sede (si tiene sede asignada) o sólo los propios. */
export function filtroTicketsVisibles(user: HasPermissions & { id: string; locationId?: string | null }): { createdById?: string; locationId?: string } {
  if (isAdmin(user) || can(user, "VER_TODOS_LOS_TICKETS")) return {};
  if (user.locationId) return { locationId: user.locationId };
  return { createdById: user.id };
}

/** Si puede ver un ticket puntual (misma regla que el listado). */
export function puedeVerTicket(user: HasPermissions & { id: string; locationId?: string | null }, t: { createdById: string; locationId: string }): boolean {
  const f = filtroTicketsVisibles(user);
  if (f.locationId) return t.locationId === f.locationId;
  if (f.createdById) return t.createdById === f.createdById;
  return true;
}

export function canAny(user: HasPermissions, perms: Permission[]): boolean {
  return perms.some((p) => user.permissions.includes(p));
}
