// PATCH /api/quotes/[id]/sin-factura { noInvoice: boolean } — marca que un presupuesto aprobado
// se paga sin factura (o lo desmarca). Permiso: CARGAR_FACTURAS, REGISTRAR_PAGOS o admin.
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { can, isAdmin } from "@/lib/permissions";
import { sincronizarEstadoPorPagos } from "@/lib/pagos";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = z.object({ noInvoice: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  try {
    if (!isAdmin(user) && !can(user, "CARGAR_FACTURAS") && !can(user, "REGISTRAR_PAGOS")) throw new HttpError(403, "Sin permiso");
    const q = await prisma.$transaction(async (tx) => {
      const quote = await tx.quote.findUnique({ where: { id }, include: { invoice: true, ticket: true } });
      if (!quote) throw new HttpError(404, "Presupuesto no encontrado");
      if (quote.status !== "APROBADO") throw new HttpError(409, "Sólo aplica a presupuestos aprobados");
      if (quote.invoice) throw new HttpError(409, "Este presupuesto ya tiene factura cargada");
      if (!["AUTORIZADO", "PENDIENTE_PAGO", "FINALIZADO"].includes(quote.ticket.status)) throw new HttpError(409, `El ticket está en ${quote.ticket.status}`);
      const u = await tx.quote.update({ where: { id }, data: { noInvoice: parsed.data.noInvoice } });
      await sincronizarEstadoPorPagos(tx, quote.ticketId, user, parsed.data.noInvoice ? `${quote.supplier}: se paga sin factura` : `${quote.supplier}: se cargará factura`);
      return u;
    });
    return NextResponse.json(q);
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[sin-factura]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
