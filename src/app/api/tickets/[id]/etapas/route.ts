// Etapas de una obra.
//  POST   { title }                → agrega una etapa
//  PATCH  { id, done } | { id, title } → tilda/destilda o renombra
//  DELETE { id }                   → elimina
// Permiso: CARGAR_PRESUPUESTOS, admin, o el creador mientras el ticket está NUEVO.
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, type SessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { can, isAdmin } from "@/lib/permissions";
import { recalcularAvance } from "@/lib/obra";

async function cargarTicket(id: string, user: SessionUser) {
  const t = await prisma.ticket.findUnique({ where: { id } });
  if (!t) throw new HttpError(404, "Ticket no encontrado");
  if (t.type !== "OBRA") throw new HttpError(409, "Sólo las obras tienen etapas");
  const puede = isAdmin(user) || can(user, "CARGAR_PRESUPUESTOS") || (t.createdById === user.id && t.status === "NUEVO");
  if (!puede) throw new HttpError(403, "No tenés permiso para editar las etapas");
  return t;
}

function fail(err: unknown, tag: string) {
  if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
  console.error(tag, err);
  return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = z.object({ title: z.string().trim().min(2).max(200), weight: z.coerce.number().int().min(1).max(100).nullable().optional() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Escribí el nombre de la etapa" }, { status: 400 });
  try {
    await cargarTicket(id, user);
    const item = await prisma.$transaction(async (tx) => {
      const last = await tx.workItem.findFirst({ where: { ticketId: id }, orderBy: { order: "desc" } });
      const it = await tx.workItem.create({ data: { ticketId: id, title: parsed.data.title, weight: parsed.data.weight ?? null, order: (last?.order ?? 0) + 1 } });
      await recalcularAvance(tx, id);
      return it;
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err) { return fail(err, "[etapas/post]"); }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = z.object({ id: z.string().uuid(), done: z.boolean().optional(), title: z.string().trim().min(2).max(200).optional(), weight: z.coerce.number().int().min(1).max(100).nullable().optional() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  const d = parsed.data;
  try {
    const t = await cargarTicket(id, user);
    const result = await prisma.$transaction(async (tx) => {
      const it = await tx.workItem.findFirst({ where: { id: d.id, ticketId: id } });
      if (!it) throw new HttpError(404, "Etapa no encontrada");
      const updated = await tx.workItem.update({
        where: { id: it.id },
        data: { ...(d.title !== undefined && { title: d.title }), ...(d.weight !== undefined && { weight: d.weight }), ...(d.done !== undefined && { doneAt: d.done ? new Date() : null }) },
      });
      const progress = await recalcularAvance(tx, id);
      if (d.done !== undefined) {
        await tx.statusHistory.create({ data: { ticketId: id, fromStatus: t.status, toStatus: t.status, userId: user.id, comment: `${d.done ? "Etapa terminada" : "Etapa reabierta"}: ${updated.title} (avance ${progress}%)` } });
      }
      return { item: updated, progress };
    });
    return NextResponse.json(result);
  } catch (err) { return fail(err, "[etapas/patch]"); }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = z.object({ id: z.string().uuid() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  try {
    await cargarTicket(id, user);
    await prisma.$transaction(async (tx) => {
      await tx.workItem.deleteMany({ where: { id: parsed.data.id, ticketId: id } });
      await recalcularAvance(tx, id);
    });
    return NextResponse.json({ ok: true });
  } catch (err) { return fail(err, "[etapas/delete]"); }
}
