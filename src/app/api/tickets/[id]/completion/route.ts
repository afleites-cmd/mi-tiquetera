// PATCH /api/tickets/[id]/completion — marca el trabajo como realizado (o lo desmarca)
// y/o cambia la fecha estimada. Independiente del pago. Permiso: CARGAR_PRESUPUESTOS o admin.
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError, assertCan } from "@/lib/tickets";
import { isAdmin } from "@/lib/permissions";
import { fmtDate, fmtDateOnly } from "@/lib/format";

const schema = z.object({
  completed: z.boolean().optional(),
  completedAt: z.coerce.date().optional(),
  estimatedEndDate: z.coerce.date().nullable().optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  const d = parsed.data;

  try {
    if (!isAdmin(user)) assertCan(user, "CARGAR_PRESUPUESTOS");
    const t = await prisma.ticket.findUnique({ where: { id } });
    if (!t) throw new HttpError(404, "Ticket no encontrado");

    const data: { completedAt?: Date | null; estimatedEndDate?: Date | null; progress?: number } = {};
    const comments: string[] = [];
    if (d.progress !== undefined) {
      data.progress = d.progress;
      comments.push(`Avance de obra: ${d.progress}%`);
      if (d.progress === 100 && !t.completedAt && d.completed === undefined) d.completed = true;
    }
    if (d.completed !== undefined) {
      data.completedAt = d.completed ? (d.completedAt ?? new Date()) : null;
      if (d.completed) data.progress = 100;
      comments.push(d.completed ? `Trabajo realizado (${fmtDate(data.completedAt)})` : "Se desmarcó como realizado");
    }
    if (d.estimatedEndDate !== undefined) {
      data.estimatedEndDate = d.estimatedEndDate;
      comments.push(d.estimatedEndDate ? `Fecha estimada: ${fmtDateOnly(d.estimatedEndDate)}` : "Sin fecha estimada");
    }
    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.ticket.update({ where: { id }, data });
      if (comments.length) {
        await tx.statusHistory.create({ data: { ticketId: id, fromStatus: t.status, toStatus: t.status, userId: user.id, comment: comments.join(" · ") } });
      }
      return u;
    });
    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[completion]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
