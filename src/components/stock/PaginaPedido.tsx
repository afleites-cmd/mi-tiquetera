import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { sedesVisibles, esCompras, mesActual, labelMes, ESTADOS_PEDIDO, pedidosPendientesCompras } from "@/lib/limpieza";
import { AREAS, type Area } from "@/lib/limpieza";
import { NavLimpieza } from "@/components/limpieza/NavLimpieza";
import { PedidoMensual } from "@/components/limpieza/PedidoMensual";
import { duracionPorProducto, sugerido } from "@/lib/duracion";


export async function PaginaPedido({ area, searchParams }: { area: Area; searchParams: Promise<{ sede?: string; m?: string }> }) {
  const A = AREAS[area];
  const user = await requirePermission(A.permiso);
  const sp = await searchParams;
  const sedes = await sedesVisibles(user);
  const sede = sedes.find((s) => s.id === sp.sede) ?? sedes.find((s) => s.id === user.locationId) ?? sedes[0];
  const month = sp.m && /^\d{4}-\d{2}$/.test(sp.m) ? sp.m : mesActual();
  if (!sede) return <main className="p-6 text-gray-600">No hay sedes.</main>;

  const [categorias, pedido, anteriores] = await Promise.all([
    prisma.cleaningCategory.findMany({ where: { area }, orderBy: [{ order: "asc" }, { name: "asc" }], include: { products: { where: { active: true }, orderBy: { name: "asc" } } } }),
    prisma.cleaningOrder.findUnique({ where: { area_month_locationId: { area, month, locationId: sede.id } }, include: { items: true } }),
    prisma.cleaningOrder.findMany({ where: { area, locationId: sede.id, month: { not: month } }, orderBy: { month: "desc" }, take: 6, include: { items: true } }),
  ]);
  const ultimo = anteriores.find((o) => o.month < month);
  const ultimoMap = new Map(ultimo?.items.map((i) => [i.productId, i.quantity]) ?? []);
  const actualMap = new Map(pedido?.items.map((i) => [i.productId, { quantity: i.quantity, note: i.note }]) ?? []);
  const stock = await prisma.cleaningStock.findMany({ where: { locationId: sede.id } });
  const stockMap = new Map(stock.map((s) => [s.productId, s]));
  const duracion = await duracionPorProducto({ area, locationId: sede.id });

  const data = categorias
    .map((c) => ({
      id: c.id, name: c.name,
      products: c.products.map((p) => ({
        id: p.id, name: p.name, presentation: p.presentation, brand: p.brand,
        quantity: actualMap.get(p.id)?.quantity ?? 0, note: actualMap.get(p.id)?.note ?? "",
        ultimo: ultimoMap.get(p.id) ?? 0, inventory: stockMap.get(p.id)?.inventory ?? 0, inUse: stockMap.get(p.id)?.inUse ?? 0,
        sugerido: duracion.get(p.id) ? sugerido(duracion.get(p.id)!.consumoMensual, stockMap.get(p.id)?.inventory ?? 0) : null,
      })),
    }))
    .filter((c) => c.products.length > 0);
  const todasCategorias = categorias.map((c) => ({ id: c.id, name: c.name }));

  // meses navegables: actual, siguiente y anteriores con pedidos
  const [y, m] = month.split("-").map(Number);
  const sig = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}`;
  const ant = `${m === 1 ? y - 1 : y}-${String(m === 1 ? 12 : m - 1).padStart(2, "0")}`;

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <NavLimpieza area={area} activa="pedido" sedeId={sede.id} compras={esCompras(user)} pendientes={await pedidosPendientesCompras(user, area)} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Pedido mensual</h1>
          <p className="text-sm text-gray-500">{sede.name} · {labelMes(month)}{pedido && <> · <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ESTADOS_PEDIDO[pedido.status].color}`}>{ESTADOS_PEDIDO[pedido.status].label}</span></>}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link href={`/${A.slug}/pedidos?sede=${sede.id}&m=${ant}`} className="rounded-lg border px-3 py-2 hover:bg-gray-50">← {labelMes(ant)}</Link>
          <Link href={`/${A.slug}/pedidos?sede=${sede.id}&m=${sig}`} className="rounded-lg border px-3 py-2 hover:bg-gray-50">{labelMes(sig)} →</Link>
          {sedes.length > 1 && (
            <form className="flex items-center gap-2">
              <input type="hidden" name="m" value={month} />
              <select name="sede" defaultValue={sede.id} className="rounded-lg border border-gray-300 px-3 py-2">{sedes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <button className="rounded-lg border px-3 py-2 hover:bg-gray-50">Ver</button>
            </form>
          )}
          {esCompras(user) && <Link href={`/${A.slug}/pedidos/consolidado?m=${month}`} className="rounded-lg bg-gray-900 px-3 py-2 font-medium text-white">Consolidado de compras</Link>}
        </div>
      </div>

      <PedidoMensual
        area={area}
        month={month}
        locationId={sede.id}
        categorias={data}
        todasCategorias={todasCategorias}
        pedido={pedido ? { id: pedido.id, status: pedido.status, note: pedido.note } : null}
        ultimoMes={ultimo?.month ?? null}
        compras={esCompras(user)}
      />

      {anteriores.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="mb-2 font-semibold">Pedidos anteriores de {sede.name}</h2>
          <ul className="divide-y divide-gray-100 text-sm">
            {anteriores.map((o) => (
              <li key={o.id} className="flex items-center justify-between py-2">
                <Link href={`/${A.slug}/pedidos?sede=${sede.id}&m=${o.month}`} className="font-medium capitalize text-blue-700 hover:underline">{labelMes(o.month)}</Link>
                <span className="text-gray-500">{o.items.length} productos · {o.items.reduce((a, i) => a + i.quantity, 0)} unidades</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ESTADOS_PEDIDO[o.status].color}`}>{ESTADOS_PEDIDO[o.status].label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
