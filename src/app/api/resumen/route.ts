// GET /api/resumen?m=YYYY-MM — descarga el resumen del mes en Excel (misma estructura que la planilla).
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getSessionUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { MESES, resumenPorSede } from "@/lib/resumen";
import { RUBROS } from "@/lib/workflow";
import { ESTADO } from "@/components/tickets/EstadoBadge";
import { demoraTicket } from "@/lib/format";
import type { Rubro, TicketStatus } from "@/generated/prisma/enums";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || !can(user, "VER_TODOS_LOS_TICKETS")) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  const m = new URL(req.url).searchParams.get("m") ?? "";
  const [y, mo] = m.split("-").map(Number);
  if (!y || !mo || mo < 1 || mo > 12) return NextResponse.json({ error: "Mes inválido (YYYY-MM)" }, { status: 400 });
  const r = await resumenPorSede(y, mo);

  const wb = new ExcelJS.Workbook();
  wb.creator = "Tiquetera";
  const money = '"$"#,##0';

  // Hoja Resumen
  const ws = wb.addWorksheet("Resumen");
  ws.addRow([`Resumen de refacciones por sede — ${MESES[mo - 1]} ${y}`]).font = { bold: true, size: 14 };
  ws.addRow([]);
  const head = ws.addRow(["Sede", "Refacciones cargadas", "De ellas, obras", "Realizadas", "Pendientes", "Monto aprobado $", "Monto pagado $", "Saldo a pagar $"]);
  head.font = { bold: true };
  head.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE5E7EB" } };
  for (const f of r.filas) ws.addRow([f.sede, f.cargadas, f.obras, f.realizadas, f.pendientes, f.aprobado, f.pagado, f.saldo]);
  const tot = ws.addRow(["Total", r.total.cargadas, r.total.obras, r.total.realizadas, r.total.pendientes, r.total.aprobado, r.total.pagado, r.total.saldo]);
  tot.font = { bold: true };
  ws.columns = [{ width: 18 }, { width: 20 }, { width: 14 }, { width: 12 }, { width: 12 }, { width: 18 }, { width: 16 }, { width: 16 }];
  for (const col of [6, 7, 8]) ws.getColumn(col).numFmt = money;

  // Hoja Detalle
  const wd = wb.addWorksheet("Detalle");
  const h2 = wd.addRow(["Sede", "Fecha pedido", "Refacción / tarea", "Tipo", "Rubro", "Quién lo ejecuta", "Monto aprobado $", "Monto pagado $", "¿Realizado?", "Fecha finalización (real o estimada)", "Demora", "Estado"]);
  h2.font = { bold: true };
  h2.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE5E7EB" } };
  for (const d of r.detalle) {
    wd.addRow([d.sede, d.fecha, d.descripcion, d.tipo === "OBRA" ? "Obra" : "Mantenimiento", RUBROS[d.rubro as Rubro], d.proveedor ?? "", d.aprobado || null, d.pagado || null, d.realizado ? "Sí" : "No", d.realizado ?? d.estimado ?? null, demoraTicket({ createdAt: d.fecha, completedAt: d.realizado, estimatedEndDate: d.estimado }).texto, ESTADO[d.estado as TicketStatus].label]);
  }
  wd.columns = [{ width: 14 }, { width: 12 }, { width: 44 }, { width: 14 }, { width: 14 }, { width: 26 }, { width: 16 }, { width: 14 }, { width: 11 }, { width: 18 }, { width: 30 }, { width: 20 }];
  wd.getColumn(2).numFmt = "dd/mm/yyyy";
  wd.getColumn(10).numFmt = "dd/mm/yyyy";
  wd.getColumn(7).numFmt = money;
  wd.getColumn(8).numFmt = money;
  wd.views = [{ state: "frozen", ySplit: 1 }];

  const buf = await wb.xlsx.writeBuffer();
  return new NextResponse(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="refacciones-${y}-${String(mo).padStart(2, "0")}.xlsx"`,
    },
  });
}
