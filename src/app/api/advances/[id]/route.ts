// DELETE /api/advances/[id] — anula un adelanto (REGISTRAR_PAGOS o admin).
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError, assertCan } from "@/lib/tickets";
import { isAdmin } from "@/lib/permissions";
import { deleteAttachment } from "@/lib/blob";
import { sincronizarEstadoPorPagos } from "@/lib/pagos";

const ars = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS" });

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  try {
    if (!isAdmin(user)) assertCan(user, "REGISTRAR_PAGOS");
    const receiptUrl = await prisma.$transaction(async (tx) => {
      const a = await tx.advance.findUnique({ where: { id }, include: { quote: true } });
      if (!a) throw new HttpError(404, "Adelanto no encontrado");
      await tx.advance.delete({ where: { id } });
      await sincronizarEstadoPorPagos(tx, a.quote.ticketId, user, `Adelanto anulado: ${ars(a.amount.toNumber())} a ${a.quote.supplier}`);
      return a.receiptUrl;
    });
    if (receiptUrl) await deleteAttachment(receiptUrl);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[advances/delete]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
