// POST /api/tickets — alta de ticket (cualquier usuario puede reportar).
import { NextResponse } from "next/server";
import { z } from "zod";
import { Priority, Rubro, TicketType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { sedeFijaTickets } from "@/lib/permissions";
import { avisarTicketNuevo } from "@/lib/notificaciones";
import { getSessionUser } from "@/lib/auth";
import { HttpError, assertCan } from "@/lib/tickets";

const schema = z.object({
  locationId: z.string().uuid(),
  floor: z.string().trim().min(1).max(50),
  specificPlace: z.string().trim().min(1).max(100),
  description: z.string().trim().min(5).max(2000),
  priority: z.nativeEnum(Priority).default("VERDE"),
  type: z.nativeEnum(TicketType).default("MANTENIMIENTO"),
  rubro: z.nativeEnum(Rubro).default("OTRO"),
  /// Etapas de la obra (sólo type=OBRA), en orden.
  etapas: z.array(z.object({ title: z.string().trim().min(2).max(200), weight: z.coerce.number().int().min(1).max(100).nullable().optional() })).max(50).optional(),
  estimatedEndDate: z.coerce.date().optional(),
  photoUrl: z.string().optional(),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Body inválido", details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    assertCan(user, "CREAR_TICKETS");
    const sedeFija = sedeFijaTickets(user);
    if (sedeFija && parsed.data.locationId !== sedeFija) throw new HttpError(403, "Sólo podés cargar tickets de tu sede");
    const ticket = await prisma.$transaction(async (tx) => {
      const { etapas, ...data } = parsed.data;
      const t = await tx.ticket.create({ data: { ...data, createdById: user.id } });
      if (data.type === "OBRA" && etapas?.length) {
        await tx.workItem.createMany({ data: etapas.map((e, i) => ({ ticketId: t.id, title: e.title, weight: e.weight ?? null, order: i + 1 })) });
      }
      await tx.statusHistory.create({
        data: { ticketId: t.id, fromStatus: null, toStatus: "NUEVO", userId: user.id, comment: "Ticket creado" },
      });
      return t;
    });
    avisarTicketNuevo(ticket.id, user.id);
    return NextResponse.json(ticket, { status: 201 });
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[tickets]", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
