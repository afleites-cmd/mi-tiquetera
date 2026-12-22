// Áreas de stock (sin dependencias de servidor: se usa también en componentes cliente).
import type { StockArea } from "@/generated/prisma/enums";

export type Area = StockArea;

export const AREAS = {
  LIMPIEZA: { slug: "limpieza", nombre: "Limpieza", stock: "Stock de limpieza", productos: "Productos de limpieza", pedido: "Pedido de limpieza", quien: "El personal de limpieza", permiso: "VER_LIMPIEZA" as const },
  PAPELERIA: { slug: "papeleria", nombre: "Papelería", stock: "Stock de papelería", productos: "Artículos de papelería", pedido: "Pedido de papelería", quien: "Recepción", permiso: "VER_PAPELERIA" as const },
} as const;

export function areaDeSlug(slug: string): Area | null {
  return slug === "limpieza" ? "LIMPIEZA" : slug === "papeleria" ? "PAPELERIA" : null;
}
export function esArea(v: unknown): v is Area { return v === "LIMPIEZA" || v === "PAPELERIA"; }
