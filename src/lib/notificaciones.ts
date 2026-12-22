// Qué aviso push manda cada evento y a quién. Se ejecuta después de enviar la respuesta (after()),
// así la transacción ya está confirmada y no demora la API.
import type { TicketStatus } from "@/generated/prisma/client";
import { after } from "next/server";
import { prisma } from "./prisma";
import { notificarEnSegundoPlano, usuariosCon } from "./push";
import { labelMes, AREAS } from "./limpieza";

const corto = (s: string, n = 70) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/** Avisos por cambio de estado de un ticket (se llama desde moveTicket, fuera de la transacción). */
export function avisarCambioTicket(ticketId: string, target: TicketStatus, actorId: string) {
  after(async () => {
    try {
      const t = await prisma.ticket.findUnique({ where: { id: ticketId }, include: { location: true } });
      if (!t) return;
      const url = `/tickets/${t.id}`;
      const lugar = `${t.location.name} · ${corto(t.description, 50)}`;
      const tag = `ticket-${t.id}`;
      switch (target) {
        case "PENDIENTE_APROBACION":
          notificarEnSegundoPlano(usuariosCon("APROBAR_PRESUPUESTOS", { excluir: actorId }), { title: "Presupuesto para aprobar", body: lugar, url, tag });
          break;
        case "AUTORIZADO":
          notificarEnSegundoPlano(usuariosCon("CARGAR_PRESUPUESTOS", { excluir: actorId }).then((ids) => [...ids, t.createdById].filter((id) => id !== actorId)), { title: "Presupuesto aprobado ✅", body: lugar, url, tag });
          break;
        case "RECHAZADO":
          notificarEnSegundoPlano(usuariosCon("CARGAR_PRESUPUESTOS", { excluir: actorId }).then((ids) => [...ids, t.createdById].filter((id) => id !== actorId)), { title: "Presupuesto rechazado", body: `${lugar} · hay que cargar otro`, url, tag });
          break;
        case "PENDIENTE_PAGO":
          notificarEnSegundoPlano(usuariosCon("REGISTRAR_PAGOS", { excluir: actorId }), { title: "Factura para pagar", body: lugar, url: "/dashboard/tesoreria", tag });
          break;
        case "FINALIZADO":
          if (t.createdById !== actorId) notificarEnSegundoPlano([t.createdById], { title: "Ticket finalizado", body: lugar, url, tag });
          break;
      }
    } catch (e) { console.warn("[push] avisarCambioTicket", e); }
  });
}

/** Ticket nuevo: a quienes cargan presupuestos (mantenimiento/compras). */
export function avisarTicketNuevo(ticketId: string, actorId: string) {
  after(async () => {
    try {
      const t = await prisma.ticket.findUnique({ where: { id: ticketId }, include: { location: true } });
      if (!t) return;
      const urg = t.priority === "ROJO" ? "🔴 URGENTE · " : t.priority === "AMARILLO" ? "🟡 " : "";
      notificarEnSegundoPlano(usuariosCon("CARGAR_PRESUPUESTOS", { excluir: actorId }), { title: `${urg}Nuevo ticket en ${t.location.name}`, body: corto(`${t.type === "OBRA" ? "Obra: " : ""}${t.description}`), url: `/tickets/${t.id}`, tag: `ticket-${t.id}` });
    } catch (e) { console.warn("[push] avisarTicketNuevo", e); }
  });
}

/** Pedido de limpieza: enviado → compras; comprado/entregado → la sede. */
export function avisarPedido(orderId: string, status: "ENVIADO" | "COMPRADO" | "ENTREGADO", actorId: string) {
  after(async () => {
    try {
      const o = await prisma.cleaningOrder.findUnique({ where: { id: orderId }, include: { location: true, items: true } });
      if (!o) return;
      const mes = labelMes(o.month);
      if (status === "ENVIADO") {
        const A = AREAS[o.area];
        const compras = await prisma.user.findMany({ where: { active: true, permissions: { hasEvery: [A.permiso, "VER_TODOS_LOS_TICKETS"] } }, select: { id: true } });
        notificarEnSegundoPlano(compras.map((u) => u.id).filter((id) => id !== actorId), { title: `${A.pedido}: ${o.location.name}`, body: `${mes} · ${o.items.length} productos, ${o.items.reduce((a, i) => a + i.quantity, 0)} unidades`, url: `/${A.slug}/pedidos/consolidado?m=${o.month}`, tag: `pedido-${o.id}` });
      } else {
        const A = AREAS[o.area];
        const sede = await prisma.user.findMany({ where: { active: true, locationId: o.locationId, permissions: { has: A.permiso } }, select: { id: true } });
        notificarEnSegundoPlano([...sede.map((u) => u.id), o.createdById].filter((id) => id !== actorId), status === "COMPRADO"
          ? { title: `${A.pedido} de ${mes} comprado`, body: `${o.location.name}: compras ya lo compró, está por llegar`, url: `/${A.slug}/pedidos?sede=${o.locationId}&m=${o.month}`, tag: `pedido-${o.id}` }
          : { title: `${A.pedido} de ${mes} entregado 📦`, body: `${o.location.name}: la mercadería ya está en el inventario`, url: `/${A.slug}?sede=${o.locationId}`, tag: `pedido-${o.id}` });
      }
    } catch (e) { console.warn("[push] avisarPedido", e); }
  });
}
