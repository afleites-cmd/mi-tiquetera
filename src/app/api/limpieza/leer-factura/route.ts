// POST /api/limpieza/leer-factura { url } — lee con IA una factura/remito (foto o PDF ya subido) y
// devuelve renglones con producto sugerido. No modifica stock: la carga se confirma aparte.
// GET → { configurada: boolean } (si hay clave de IA en el servidor)
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HttpError } from "@/lib/tickets";
import { assertLimpieza } from "@/lib/limpieza";
import { iaConfigurada, leerFactura, MODELO_IA } from "@/lib/leer-factura";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const maxDuration = 60;

export async function GET() {
  return NextResponse.json({ configurada: iaConfigurada() || process.env.LEER_FACTURA_MOCK === "1", modelo: MODELO_IA });
}

async function leerBytes(url: string): Promise<{ base64: string; mediaType: string }> {
  if (url.startsWith("/uploads/")) {
    const buf = await readFile(path.join(process.cwd(), "public", url));
    const ext = path.extname(url).toLowerCase();
    return { base64: buf.toString("base64"), mediaType: ext === ".pdf" ? "application/pdf" : ext === ".png" ? "image/png" : "image/jpeg" };
  }
  const res = await fetch(url);
  if (!res.ok) throw new HttpError(400, "No se pudo leer el archivo subido");
  const ct = (res.headers.get("content-type") ?? "").split(";")[0].trim();
  const buf = Buffer.from(await res.arrayBuffer());
  const mediaType = ct.startsWith("image/") || ct === "application/pdf" ? ct : url.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg";
  return { base64: buf.toString("base64"), mediaType };
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const parsed = z.object({ url: z.string().min(1) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });
  try {
    assertLimpieza(user);
    if (!iaConfigurada() && process.env.LEER_FACTURA_MOCK !== "1") {
      throw new HttpError(503, "La lectura de facturas con IA no está configurada en el servidor (falta ANTHROPIC_API_KEY).");
    }
    const [{ base64, mediaType }, productos] = await Promise.all([
      leerBytes(parsed.data.url),
      prisma.cleaningProduct.findMany({ where: { active: true }, include: { category: true }, orderBy: [{ category: { order: "asc" } }, { name: "asc" }] }),
    ]);
    if (base64.length > 20 * 1024 * 1024) throw new HttpError(413, "El archivo es demasiado grande para leerlo");
    const leida = await leerFactura({
      base64, mediaType,
      catalogo: productos.map((p) => ({ id: p.id, nombre: p.name, categoria: p.category.name, presentacion: p.presentation, marca: p.brand })),
    });
    return NextResponse.json(leida);
  } catch (err) {
    if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[leer-factura]", err);
    const msg = (err as Error).message ?? "";
    return NextResponse.json({ error: /not_found|model/i.test(msg) ? `El modelo de IA configurado (${MODELO_IA}) no está disponible: revisá ANTHROPIC_MODEL en Vercel.` : "No se pudo leer la factura. Probá con una foto más nítida o un PDF." }, { status: 500 });
  }
}
