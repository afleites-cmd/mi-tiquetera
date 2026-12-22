import Link from "next/link";
import { AREAS, type Area } from "@/lib/limpieza";

/** Pestañas del módulo de limpieza, iguales en todas sus pantallas. */
export function NavLimpieza({ area, activa, sedeId, compras, pendientes = 0 }: { area: Area; activa: "stock" | "pedido" | "consolidado" | "factura" | "productos" | "historial"; sedeId?: string; compras: boolean; pendientes?: number }) {
  const base = `/${AREAS[area].slug}`;
  // compras = gestiona el stock (ingresos, facturas, productos); el rol Limpieza sólo ve Stock, Pedido e Historial.
  const q = sedeId ? `?sede=${sedeId}` : "";
  const tabs = [
    { key: "stock", label: "Stock", href: `${base}${q}` },
    { key: "pedido", label: "Pedido del mes", href: `${base}/pedidos${q}` },
    ...(compras ? [{ key: "consolidado", label: pendientes ? `Compras (${pendientes})` : "Compras", href: `${base}/pedidos/consolidado` }] : []),
    ...(compras ? [{ key: "factura", label: "Cargar factura", href: `${base}/factura${q}` }, { key: "productos", label: "Productos", href: `${base}/productos` }] : []),
    { key: "historial", label: "Historial", href: `${base}/historial${q}` },
  ];
  return (
    <nav className="-mx-4 flex gap-1 overflow-x-auto border-b border-gray-200 px-4 sm:mx-0 sm:px-0">
      {tabs.map((t) => (
        <Link key={t.key} href={t.href} className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${activa === t.key ? "border-blue-600 text-blue-700" : "border-transparent text-gray-600 hover:text-gray-900"}`}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
