// GET /api/limpieza/pedidos/consolidado?m=YYYY-MM → Excel con la matriz producto × sede (como la hoja "MARIA COMPRAS")
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { esCompras, labelMes, mesActual, esArea, AREAS, type Area } from "@/lib/limpieza";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (!esCompras(user)) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const m = sp.get("m") ?? mesActual();
  const a = sp.get("area"); const area: Area = esArea(a) ? a : "LIMPIEZA";
  if (!/^\d{4}-\d{2}$/.test(m)) return NextResponse.json({ error: "Mes inválido" }, { status: 400 });

  const orders = await prisma.cleaningOrder.findMany({ where: { month: m, area }, include: { location: true, items: { include: { product: { include: { category: true } } } } }, orderBy: { location: { name: "asc" } } });
  const sedes = orders.map((o) => o.location.name);
  const productos = new Map<string, { nombre: string; cat: string; porSede: Record<string, number> }>();
  for (const o of orders) for (const it of o.items) {
    const p = productos.get(it.productId) ?? { nombre: it.product.name + (it.product.presentation ? ` (${it.product.presentation})` : ""), cat: it.product.category.name, porSede: {} };
    p.porSede[o.location.name] = (p.porSede[o.location.name] ?? 0) + it.quantity;
    productos.set(it.productId, p);
  }
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(`Pedido ${m}`);
  ws.addRow([`${AREAS[area].pedido} · ${labelMes(m)}`]).font = { bold: true, size: 14 };
  ws.addRow([]);
  const hdr = ws.addRow(["Categoría", "Producto", ...sedes, "TOTAL A COMPRAR"]);
  hdr.font = { bold: true }; hdr.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE5E7EB" } };
  const filas = [...productos.values()].sort((a, b) => a.cat.localeCompare(b.cat) || a.nombre.localeCompare(b.nombre));
  for (const p of filas) {
    const vals = sedes.map((s) => p.porSede[s] ?? 0);
    ws.addRow([p.cat, p.nombre, ...vals.map((v) => v || null), vals.reduce((a, b) => a + b, 0)]);
  }
  const tot = ws.addRow(["", "TOTAL", ...sedes.map((s) => filas.reduce((a, p) => a + (p.porSede[s] ?? 0), 0)), filas.reduce((a, p) => a + Object.values(p.porSede).reduce((x, y) => x + y, 0), 0)]);
  tot.font = { bold: true };
  ws.columns = [{ width: 22 }, { width: 40 }, ...sedes.map(() => ({ width: 13 })), { width: 18 }];
  ws.getColumn(3 + sedes.length).font = { bold: true };
  const buf = await wb.xlsx.writeBuffer();
  return new NextResponse(buf as ArrayBuffer, { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="pedido-${AREAS[area].slug}-${m}.xlsx"` } });
}
