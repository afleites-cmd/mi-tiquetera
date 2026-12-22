import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { sedesVisibles, esCompras, pedidosPendientesCompras, gestionaStock } from "@/lib/limpieza";
import { AREAS, type Area } from "@/lib/limpieza";
import { NavLimpieza } from "@/components/limpieza/NavLimpieza";
import { CargarFactura } from "@/components/limpieza/CargarFactura";


export async function PaginaFactura({ area, searchParams }: { area: Area; searchParams: Promise<{ sede?: string }> }) {
  const A = AREAS[area];
  const user = await requirePermission(A.permiso);
  if (!gestionaStock(user)) redirect(`/${A.slug}`);
  const sp = await searchParams;
  const sedes = await sedesVisibles(user);
  const sede = sedes.find((s) => s.id === sp.sede) ?? sedes.find((s) => s.id === user.locationId) ?? sedes[0];
  const productos = await prisma.cleaningProduct.findMany({ where: { active: true, category: { area } }, include: { category: true }, orderBy: [{ category: { order: "asc" } }, { name: "asc" }] });
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <NavLimpieza area={area} activa="factura" sedeId={sede?.id} compras={esCompras(user)} pendientes={await pedidosPendientesCompras(user, area)} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Cargar factura (OCR)</h1>
          <p className="text-sm text-gray-500">Sacale una foto a la factura o remito, o subí el PDF: el sistema lee los productos y las cantidades, vos confirmás y entran al inventario.</p>
        </div>
      </div>
      <CargarFactura
        area={area}
        sedes={sedes.map((s) => ({ id: s.id, name: s.name }))}
        sedeInicial={sede?.id ?? ""}
        productos={productos.map((p) => ({ id: p.id, label: `${p.category.name} › ${p.name}${p.brand ? ` · ${p.brand}` : ""}${p.presentation ? ` (${p.presentation})` : ""}` }))}
        catalogo={productos.map((p) => ({ id: p.id, nombre: p.name, categoria: p.category.name, presentacion: p.presentation, marca: p.brand }))}
      />
    </main>
  );
}
