import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { esCompras, pedidosPendientesCompras, gestionaStock } from "@/lib/limpieza";
import { AREAS, type Area } from "@/lib/limpieza";
import { NavLimpieza } from "@/components/limpieza/NavLimpieza";
import { ProductosLimpieza } from "@/components/limpieza/ProductosLimpieza";
import { iconoCategoria } from "@/lib/limpieza-iconos";


export async function PaginaProductos({ area }: { area: Area }) {
  const A = AREAS[area];
  const user = await requirePermission(A.permiso);
  if (!gestionaStock(user)) redirect(`/${A.slug}`);
  const categorias = await prisma.cleaningCategory.findMany({
    where: { area },
    orderBy: [{ order: "asc" }, { name: "asc" }],
    include: { products: { orderBy: [{ active: "desc" }, { name: "asc" }], include: { _count: { select: { moves: true } } } } },
  });
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <NavLimpieza area={area} activa="productos" sedeId={user.locationId ?? undefined} compras={esCompras(user)} pendientes={await pedidosPendientesCompras(user, area)} />
      <h1 className="text-2xl font-bold">{A.productos}</h1>
      <ProductosLimpieza
        area={area}
        admin={isAdmin(user)}
        categorias={categorias.map((c) => ({ id: c.id, name: c.name, icon: iconoCategoria(c.name, area), products: c.products.map((p) => ({ id: p.id, name: p.name, brand: p.brand, presentation: p.presentation, photoUrl: p.photoUrl, active: p.active, moves: p._count.moves })) }))}
      />
    </main>
  );
}
