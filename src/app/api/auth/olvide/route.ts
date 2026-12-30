// POST /api/auth/olvide — "Olvidé mi contraseña": registra el pedido y avisa a quienes administran usuarios.
// Siempre responde lo mismo (exista o no el usuario) para no revelar qué emails/DNI están cargados.
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { notificarEnSegundoPlano, usuariosCon } from "@/lib/push";

const schema = z.object({ usuario: z.string().trim().min(3).max(120) });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ingresá tu email o DNI" }, { status: 400 });
  const u = parsed.data.usuario;
  const dni = u.replace(/\D/g, "");
  try {
    const user = await prisma.user.findFirst({
      where: { active: true, OR: [{ email: { equals: u, mode: "insensitive" } }, ...(dni.length >= 6 ? [{ dni }] : [])] },
      select: { id: true, name: true, resetRequestedAt: true, location: { select: { name: true } } },
    });
    // Un pedido cada 10 minutos por usuario: evita que se repitan avisos.
    if (user && (!user.resetRequestedAt || Date.now() - user.resetRequestedAt.getTime() > 10 * 60 * 1000)) {
      await prisma.user.update({ where: { id: user.id }, data: { resetRequestedAt: new Date() } });
      notificarEnSegundoPlano(usuariosCon("ADMINISTRAR_USUARIOS"), {
        title: "Pedido de blanqueo de contraseña",
        body: `${user.name}${user.location ? ` (${user.location.name})` : ""} olvidó su contraseña`,
        url: "/usuarios",
        tag: `reset-${user.id}`,
      });
    }
  } catch (err) {
    console.error("[auth/olvide]", err);
  }
  return NextResponse.json({ ok: true });
}
