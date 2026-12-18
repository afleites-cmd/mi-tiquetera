import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { sedesVisibles } from "@/lib/limpieza";
import { iaConfigurada } from "@/lib/leer-factura";
import { CargarFactura } from "@/components/limpieza/CargarFactura";

export const dynamic = "force-dynamic";

export default async function FacturaPage({ searchParams }: { searchParams: Promise<{ sede?: string }> }) {
  const user = await requirePermission("VER_LIMPIEZA");
  const sp = await searchParams;
  const sedes = await sedesVisibles(user);
  const sede = sedes.find((s) => s.id === sp.sede) ?? sedes.find((s) => s.id === user.locationId) ?? sedes[0];
  const productos = await prisma.cleaningProduct.findMany({ where: { active: true }, include: { category: true }, orderBy: [{ category: { order: "asc" } }, { name: "asc" }] });
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Cargar factura con IA</h1>
          <p className="text-sm text-gray-500">Sacale una foto a la factura o remito (o subí el PDF): el sistema detecta los productos y las cantidades, vos confirmás y entran al inventario.</p>
        </div>
        <Link href={`/limpieza?sede=${sede?.id ?? ""}`} className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50">← Stock</Link>
      </div>
      {!(iaConfigurada() || process.env.LEER_FACTURA_MOCK === "1") && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>La lectura con IA no está configurada</strong> (falta <code>ANTHROPIC_API_KEY</code> en Vercel). Mientras tanto podés usar el <strong>OCR básico</strong>, que lee el texto de la foto en tu dispositivo.
        </div>
      )}
      <CargarFactura
        sedes={sedes.map((s) => ({ id: s.id, name: s.name }))}
        sedeInicial={sede?.id ?? ""}
        productos={productos.map((p) => ({ id: p.id, label: `${p.category.name} › ${p.name}${p.brand ? ` · ${p.brand}` : ""}${p.presentation ? ` (${p.presentation})` : ""}` }))}
        catalogo={productos.map((p) => ({ id: p.id, nombre: p.name, categoria: p.category.name, presentacion: p.presentation, marca: p.brand }))}
        iaDisponible={iaConfigurada() || process.env.LEER_FACTURA_MOCK === "1"}
      />
    </main>
  );
}
