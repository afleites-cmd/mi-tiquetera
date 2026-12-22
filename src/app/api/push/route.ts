// GET    /api/push → { configurado, publicKey }
// POST   /api/push { subscription } → guarda la suscripción del dispositivo para el usuario
// DELETE /api/push { endpoint } → la elimina
// PUT    /api/push → envía una notificación de prueba al propio usuario
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { notificarUsuarios, pushConfigurado } from "@/lib/push";

// Siempre en tiempo de ejecución (lee las claves del entorno al momento, no al compilar).
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ configurado: pushConfigurado(), publicKey: process.env.VAPID_PUBLIC_KEY ?? null });
}

const schema = z.object({
  subscription: z.object({ endpoint: z.string().url(), keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }) }),
  userAgent: z.string().max(300).optional(),
});

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Suscripción inválida" }, { status: 400 });
  const { subscription: s, userAgent } = parsed.data;
  await prisma.pushSubscription.upsert({
    where: { endpoint: s.endpoint },
    create: { userId: user.id, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth, userAgent },
    update: { userId: user.id, p256dh: s.keys.p256dh, auth: s.keys.auth, userAgent, lastUsed: new Date() },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = z.object({ endpoint: z.string().url() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  await prisma.pushSubscription.deleteMany({ where: { endpoint: parsed.data.endpoint, userId: user.id } });
  return NextResponse.json({ ok: true });
}

export async function PUT() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (!pushConfigurado()) return NextResponse.json({ error: "Las notificaciones no están configuradas en el servidor" }, { status: 503 });
  const n = await prisma.pushSubscription.count({ where: { userId: user.id } });
  if (n === 0) return NextResponse.json({ error: "Este usuario no tiene ningún dispositivo suscripto" }, { status: 404 });
  await notificarUsuarios([user.id], { title: "Mantenimiento Moebius", body: `Hola ${user.name.split(" ")[0]}: las notificaciones funcionan en este dispositivo.`, url: "/cuenta", tag: "prueba" });
  return NextResponse.json({ ok: true, dispositivos: n });
}
