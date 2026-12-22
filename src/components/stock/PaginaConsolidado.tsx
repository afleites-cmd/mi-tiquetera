import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { esCompras, labelMes, mesActual, ESTADOS_PEDIDO, pedidosPendientesCompras } from "@/lib/limpieza";
import { AREAS, type Area } from "@/lib/limpieza";
import { NavLimpieza } from "@/components/limpieza/NavLimpieza";
import { EstadoPedidoBoton } from "@/components/limpieza/EstadoPedidoBoton";


export async function PaginaConsolidado({ area, searchParams }: { area: Area; searchParams: Promise<{ m?: string }> }) {
  const A = AREAS[area];
  const user = await requirePermission(A.permiso);
  if (!esCompras(user)) redirect(`/${A.slug}/pedidos`);
  const sp = await searchParams;
  const month = sp.m && /^\d{4}-\d{2}$/.test(sp.m) ? sp.m : mesActual();
  const orders = await prisma.cleaningOrder.findMany({ where: { area, month }, include: { location: true, items: { include: { product: { include: { category: true } } } } }, orderBy: { location: { name: "asc" } } });
  const meses = await prisma.cleaningOrder.findMany({ where: { area }, distinct: ["month"], select: { month: true }, orderBy: { month: "desc" } });

  const sedes = orders.map((o) => ({ id: o.id, name: o.location.name, status: o.status }));
  const filas = new Map<string, { nombre: string; cat: string; porSede: Record<string, number> }>();
  for (const o of orders) for (const it of o.items) {
    const f = filas.get(it.productId) ?? { nombre: it.product.name + (it.product.presentation ? ` · ${it.product.presentation}` : ""), cat: it.product.category.name, porSede: {} };
    f.porSede[o.id] = (f.porSede[o.id] ?? 0) + it.quantity;
    filas.set(it.productId, f);
  }
  const lista = [...filas.values()].sort((a, b) => a.cat.localeCompare(b.cat) || a.nombre.localeCompare(b.nombre));
  const totalSede = (id: string) => lista.reduce((a, f) => a + (f.porSede[id] ?? 0), 0);

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
      <NavLimpieza area={area} activa="consolidado" compras pendientes={await pedidosPendientesCompras(user, area)} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Consolidado de compras · {A.nombre}</h1>
          <p className="text-sm capitalize text-gray-500">{labelMes(month)} · {orders.length} sedes con pedido</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <form className="flex items-center gap-2">
            <select name="m" defaultValue={month} className="rounded-lg border border-gray-300 px-3 py-2 capitalize">
              {[...new Set([mesActual(), ...meses.map((x) => x.month)])].sort().reverse().map((x) => <option key={x} value={x} className="capitalize">{labelMes(x)}</option>)}
            </select>
            <button className="rounded-lg border px-3 py-2 hover:bg-gray-50">Ver</button>
          </form>
          <a href={`/api/limpieza/pedidos/consolidado?m=${month}&area=${area}`} className="rounded-lg bg-emerald-600 px-3 py-2 font-medium text-white hover:bg-emerald-700">Descargar Excel</a>
          <Link href={`/${A.slug}/pedidos`} className="rounded-lg border px-3 py-2 hover:bg-gray-50">Pedidos por sede</Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-gray-500">Ninguna sede cargó pedido para este mes todavía.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
              <tr>
                <th className="p-3">Producto</th>
                {sedes.map((s) => (
                  <th key={s.id} className="p-3 text-right">
                    <Link href={`/${A.slug}/pedidos?sede=${orders.find((o) => o.id === s.id)!.locationId}&m=${month}`} className="hover:underline">{s.name}</Link>
                    <div className="mt-1 font-normal normal-case"><span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${ESTADOS_PEDIDO[s.status].color}`}>{ESTADOS_PEDIDO[s.status].label}</span></div>
                  </th>
                ))}
                <th className="p-3 text-right">Total a comprar</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((f, i) => {
                const prevCat = i > 0 ? lista[i - 1].cat : null;
                const tot = Object.values(f.porSede).reduce((a, b) => a + b, 0);
                return (
                  <>
                    {f.cat !== prevCat && <tr key={"c" + f.cat} className="bg-gray-50"><td colSpan={sedes.length + 2} className="px-3 py-1 text-xs font-bold uppercase tracking-wide text-gray-600">{f.cat}</td></tr>}
                    <tr key={f.nombre} className="border-t border-gray-100">
                      <td className="p-3">{f.nombre}</td>
                      {sedes.map((s) => <td key={s.id} className="p-3 text-right tabular-nums text-gray-700">{f.porSede[s.id] || <span className="text-gray-300">·</span>}</td>)}
                      <td className="p-3 text-right font-bold tabular-nums">{tot}</td>
                    </tr>
                  </>
                );
              })}
              <tr className="border-t-2 border-gray-300 bg-gray-50 font-bold">
                <td className="p-3">Total unidades</td>
                {sedes.map((s) => <td key={s.id} className="p-3 text-right tabular-nums">{totalSede(s.id)}</td>)}
                <td className="p-3 text-right tabular-nums">{sedes.reduce((a, s) => a + totalSede(s.id), 0)}</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="p-3 text-xs text-gray-500">Acciones</td>
                {sedes.map((s) => <td key={s.id} className="p-2 text-right"><EstadoPedidoBoton id={s.id} status={s.status} /></td>)}
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
