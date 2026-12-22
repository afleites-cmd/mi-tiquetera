// Envío de notificaciones Web Push (sin servicios externos: claves VAPID propias).
import * as webpush from "web-push";
import type { Permission, Role } from "@/generated/prisma/client";
import { prisma } from "./prisma";

export function pushConfigurado() {
  return !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

let configurado = false;
function configurar() {
  if (configurado || !pushConfigurado()) return;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT ?? "mailto:sistemas@moebiuscentroterapeutico.com", process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  configurado = true;
}

export interface Aviso { title: string; body: string; url?: string; tag?: string }

/** Envía el aviso a todos los dispositivos de los usuarios dados. Nunca lanza: los errores se registran. */
export async function notificarUsuarios(userIds: string[], aviso: Aviso) {
  if (!pushConfigurado() || userIds.length === 0) return;
  configurar();
  const subs = await prisma.pushSubscription.findMany({ where: { userId: { in: [...new Set(userIds)] }, user: { active: true } } });
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(aviso), { TTL: 60 * 60 * 24 });
      await prisma.pushSubscription.update({ where: { id: s.id }, data: { lastUsed: new Date() } }).catch(() => {});
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await prisma.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
      else console.warn("[push] no se pudo enviar", code, (err as Error).message);
    }
  }));
}

/** Usuarios activos con un permiso (opcionalmente filtrados por sede o excluyendo a quien originó la acción). */
export async function usuariosCon(permiso: Permission, opts: { excluir?: string; locationId?: string | null; roles?: Role[] } = {}) {
  const us = await prisma.user.findMany({
    where: {
      active: true,
      permissions: { has: permiso },
      ...(opts.roles ? { role: { in: opts.roles } } : {}),
      ...(opts.locationId ? { OR: [{ locationId: opts.locationId }, { locationId: null }] } : {}),
    },
    select: { id: true },
  });
  return us.map((u) => u.id).filter((id) => id !== opts.excluir);
}

/** notificarUsuarios sin esperar (para no demorar la respuesta de la API). */
export function notificarEnSegundoPlano(userIds: Promise<string[]> | string[], aviso: Aviso) {
  Promise.resolve(userIds).then((ids) => notificarUsuarios(ids, aviso)).catch((e) => console.warn("[push]", e));
}
