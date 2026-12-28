import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { sedesVisibles, inicioMes, esCompras, labelMes, pedidosPendientesCompras, gestionaStock } from "@/lib/limpieza";
import { AREAS, type Area } from "@/lib/limpieza";
import { NavLimpieza } from "@/components/limpieza/NavLimpieza";
import { StockLimpieza, type CategoriaStock } from "@/components/limpieza/StockLimpieza";
import { iconoCategoria } from "@/lib/limpieza-iconos";
import { duracionPorProducto } from "@/lib/duracion";


export async function PaginaStock({ area, searchParams }: { area: Area; searchParams: Promise<{ sede?: string; q?: string }> }) {
  const A = AREAS[area];
  const user = await requirePermission(A.permiso);
  const sp = await searchParams;
  const sedes = await sedesVisibles(user);
  const sede = sedes.find((s) => s.id === sp.sede) ?? sedes.find((s) => s.id === user.locationId) ?? sedes[0];
  if (!sede) {
    return <main className="mx-auto max-w-5xl p-6"><p className="text-gray-600">No hay sedes cargadas.</p></main>;
  }

  const [categorias, terminadosMes] = await Promise.all([
    prisma.cleaningCategory.findMany({
      where: { area },
      orderBy: [{ order: "asc" }, { name: "asc" }],
      include: {
        products: {
          where: { active: true },
          orderBy: [{ name: "asc" }, { brand: "asc" }],
          include: { stocks: { where: { locationId: sede.id } } },
        },
      },
    }),
    prisma.cleaningMovement.groupBy({
      by: ["productId"],
      where: { locationId: sede.id, type: "TERMINADO", createdAt: { gte: inicioMes() } },
      _sum: { quantity: true },
    }),
  ]);
  const terminados = new Map(terminadosMes.map((t) => [t.productId, t._sum.quantity ?? 0]));
  const duracion = await duracionPorProducto({ area, locationId: sede.id });

  const data: CategoriaStock[] = categorias
    .map((c) => ({
      id: c.id,
      name: c.name,
      icon: iconoCategoria(c.name, area),
      products: c.products.map((p) => ({
        id: p.id, name: p.name, brand: p.brand, presentation: p.presentation, photoUrl: p.photoUrl,
        inventory: p.stocks[0]?.inventory ?? 0, inUse: p.stocks[0]?.inUse ?? 0, terminadosMes: terminados.get(p.id) ?? 0,
        duraDias: duracion.get(p.id)?.promedioDias ?? null, consumoMensual: duracion.get(p.id)?.consumoMensual ?? 0, enUsoDesdeDias: duracion.get(p.id)?.enUsoDesdeDias ?? null,
      })),
    }))
    .filter((c) => c.products.length > 0);

  const pendientesCompras = esCompras(user)
    ? await prisma.cleaningOrder.findMany({ where: { area, status: { in: ["ENVIADO", "COMPRADO"] } }, include: { location: true }, orderBy: [{ month: "desc" }, { location: { name: "asc" } }] })
    : [];
  const totales = data.flatMap((c) => c.products).reduce((a, p) => ({ inv: a.inv + p.inventory, uso: a.uso + p.inUse, fin: a.fin + p.terminadosMes }), { inv: 0, uso: 0, fin: 0 });

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <NavLimpieza area={area} activa="stock" sedeId={sede.id} compras={esCompras(user)} pendientes={await pedidosPendientesCompras(user, area)} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{A.stock}</h1>
          <p className="text-sm text-gray-500">{sede.name} · {new Date().toLocaleDateString("es-AR", { month: "long", year: "numeric", timeZone: "America/Argentina/Buenos_Aires" })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sedes.length > 1 && (
            <form className="flex items-center gap-2">
              <select name="sede" defaultValue={sede.id} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
                {sedes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50">Ver</button>
            </form>
          )}
          <Link href={`/${A.slug}/pedidos?sede=${sede.id}`} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">Pedido del mes</Link>
          {gestionaStock(user) && <Link href={`/${A.slug}/factura?sede=${sede.id}`} className="rounded-lg border border-violet-300 bg-violet-50 px-3 py-2 text-sm font-medium text-violet-800 hover:bg-violet-100">Cargar factura</Link>}
        </div>
      </div>

      {pendientesCompras.length > 0 && (
        <div className="rounded-xl border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong>Pedidos para compras: {pendientesCompras.filter((o) => o.status === "ENVIADO").length} enviados · {pendientesCompras.filter((o) => o.status === "COMPRADO").length} comprados sin entregar</strong>
            <Link href={`/${A.slug}/pedidos/consolidado?m=${pendientesCompras[0].month}`} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">Ver consolidado</Link>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {pendientesCompras.map((o) => <li key={o.id}><Link href={`/${A.slug}/pedidos?sede=${o.locationId}&m=${o.month}`} className="hover:underline">{o.location.name} · <span className="capitalize">{labelMes(o.month)}</span> · {o.status === "ENVIADO" ? "enviado" : "comprado"}</Link></li>)}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 sm:p-4"><div className="text-xs font-semibold uppercase text-blue-700">Inventario</div><div className="text-2xl font-bold text-blue-900">{totales.inv}</div><div className="text-xs text-blue-700">unidades en depósito</div></div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 sm:p-4"><div className="text-xs font-semibold uppercase text-amber-700">En uso</div><div className="text-2xl font-bold text-amber-900">{totales.uso}</div><div className="text-xs text-amber-700">abiertos / en servicio</div></div>
        <div className="rounded-xl border border-gray-200 bg-gray-100 p-3 sm:p-4"><div className="text-xs font-semibold uppercase text-gray-600">Terminados</div><div className="text-2xl font-bold text-gray-800">{totales.fin}</div><div className="text-xs text-gray-600">este mes</div></div>
      </div>

      {data.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
          <p>Todavía no hay productos cargados.</p>
          <StockLimpieza area={area} categorias={[]} locationId={sede.id} todasCategorias={categorias.map((c) => ({ id: c.id, name: c.name }))} gestiona={gestionaStock(user)} />
        </div>
      ) : (
        <StockLimpieza area={area} categorias={data} locationId={sede.id} todasCategorias={categorias.map((c) => ({ id: c.id, name: c.name }))} gestiona={gestionaStock(user)} />
      )}
    </main>
  );
}
