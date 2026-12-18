import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { sedesVisibles, MOVIMIENTOS } from "@/lib/limpieza";
import { fmtDateTime } from "@/lib/format";
import { BotonEliminar } from "@/components/ui/BotonEliminar";
import { isAdmin } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function HistorialPage({ searchParams }: { searchParams: Promise<{ sede?: string }> }) {
  const user = await requirePermission("VER_LIMPIEZA");
  const sp = await searchParams;
  const sedes = await sedesVisibles(user);
  const sede = sedes.find((s) => s.id === sp.sede) ?? sedes.find((s) => s.id === user.locationId) ?? sedes[0];
  const moves = sede
    ? await prisma.cleaningMovement.findMany({
        where: { locationId: sede.id },
        orderBy: { createdAt: "desc" },
        take: 300,
        include: { product: { include: { category: true } }, user: { select: { name: true } } },
      })
    : [];
  const hace24h = Date.now() - 24 * 3600 * 1000;
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Historial de movimientos</h1>
          <p className="text-sm text-gray-500">{sede?.name ?? "—"} · últimos {moves.length}</p>
        </div>
        <Link href={`/limpieza?sede=${sede?.id ?? ""}`} className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50">← Volver al stock</Link>
      </div>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
            <tr><th className="p-3">Fecha</th><th className="p-3">Producto</th><th className="p-3">Movimiento</th><th className="p-3 text-right">Cantidad</th><th className="p-3">Quién</th><th className="p-3">Nota</th><th className="p-3"></th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {moves.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-400">Sin movimientos todavía.</td></tr>}
            {moves.map((m) => (
              <tr key={m.id}>
                <td className="whitespace-nowrap p-3 text-gray-600">{fmtDateTime(m.createdAt)}</td>
                <td className="p-3"><div className="font-medium">{m.product.name}{m.product.brand && <span className="text-gray-500"> · {m.product.brand}</span>}</div><div className="text-xs text-gray-500">{m.product.category.name}</div></td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${MOVIMIENTOS[m.type].color}`}>{MOVIMIENTOS[m.type].label}</span></td>
                <td className="p-3 text-right font-semibold tabular-nums">{m.type === "AJUSTE" && m.quantity > 0 ? "+" : ""}{m.quantity}</td>
                <td className="p-3 text-gray-600">{m.user.name}</td>
                <td className="p-3 text-gray-500">{m.note ?? ""}</td>
                <td className="p-3 text-right">
                  {(isAdmin(user) || (m.userId === user.id && m.createdAt.getTime() > hace24h)) && (
                    <BotonEliminarMovimiento id={m.id} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function BotonEliminarMovimiento({ id }: { id: string }) {
  return <BotonEliminar url="/api/limpieza/movimientos" label="Anular" confirm="¿Anular este movimiento? El stock vuelve a como estaba." body={{ id }} className="px-2 py-0.5" />;
}
