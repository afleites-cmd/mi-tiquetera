// Lectura de facturas/remitos de limpieza con IA (Claude): devuelve renglones con producto sugerido del catálogo.
import Anthropic from "@anthropic-ai/sdk";

export interface RenglonLeido {
  descripcion: string;
  cantidad: number;
  precioUnitario: number | null;
  total: number | null;
  /** id del producto del catálogo que mejor coincide, o null si no hay uno claro */
  productoId: string | null;
  confianza: "alta" | "media" | "baja";
}
export interface FacturaLeida {
  proveedor: string | null;
  fecha: string | null;
  numero: string | null;
  total: number | null;
  renglones: RenglonLeido[];
}

export interface ProductoCatalogo { id: string; nombre: string; categoria: string; presentacion: string | null; marca: string | null }

export const MODELO_IA = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5";

export function iaConfigurada() {
  return !!process.env.ANTHROPIC_API_KEY;
}

const ESQUEMA = {
  type: "object",
  properties: {
    proveedor: { type: ["string", "null"] },
    fecha: { type: ["string", "null"], description: "YYYY-MM-DD" },
    numero: { type: ["string", "null"] },
    total: { type: ["number", "null"] },
    renglones: {
      type: "array",
      items: {
        type: "object",
        properties: {
          descripcion: { type: "string" },
          cantidad: { type: "number" },
          precioUnitario: { type: ["number", "null"] },
          total: { type: ["number", "null"] },
          productoId: { type: ["string", "null"] },
          confianza: { type: "string", enum: ["alta", "media", "baja"] },
        },
        required: ["descripcion", "cantidad", "precioUnitario", "total", "productoId", "confianza"],
      },
    },
  },
  required: ["proveedor", "fecha", "numero", "total", "renglones"],
} as const;

/**
 * Lee la factura (imagen o PDF en base64) y empareja cada renglón con el catálogo.
 * Usa tool-use para forzar JSON con el esquema de arriba.
 */
export async function leerFactura(opts: { base64: string; mediaType: string; catalogo: ProductoCatalogo[] }): Promise<FacturaLeida> {
  if (process.env.LEER_FACTURA_MOCK === "1") return mock(opts.catalogo);
  const client = new Anthropic();
  const catalogoTxt = opts.catalogo.map((p) => `${p.id} | ${p.categoria} | ${p.nombre}${p.marca ? ` · ${p.marca}` : ""}${p.presentacion ? ` (${p.presentacion})` : ""}`).join("\n");

  const contenido: Anthropic.ContentBlockParam[] = [
    opts.mediaType === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: opts.base64 } }
      : { type: "image", source: { type: "base64", media_type: opts.mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif", data: opts.base64 } },
    {
      type: "text",
      text: `Esta es una factura, remito o ticket de compra de productos de limpieza de una institución en Argentina.
Extraé TODOS los renglones de productos con su cantidad (unidades compradas; si dice "x 12" o "pack x4" es 1 pack, no 4, salvo que el precio sea por unidad), precio unitario y total si figuran. Ignorá subtotales, IVA, percepciones, descuentos y envío.
Para cada renglón elegí el producto del catálogo que corresponde (por tipo de producto y presentación; la marca puede diferir). Si ninguno corresponde claramente, productoId = null y confianza "baja".
Montos en pesos argentinos como número (sin separadores de miles; coma decimal → punto).

CATÁLOGO (id | categoría | producto):
${catalogoTxt}

Respondé únicamente llamando a la herramienta registrar_factura.`,
    },
  ];

  const res = await client.messages.create({
    model: MODELO_IA,
    max_tokens: 4000,
    tools: [{ name: "registrar_factura", description: "Registra los datos leídos de la factura", input_schema: ESQUEMA as unknown as Anthropic.Tool.InputSchema }],
    tool_choice: { type: "tool", name: "registrar_factura" },
    messages: [{ role: "user", content: contenido }],
  });
  const tool = res.content.find((c): c is Anthropic.ToolUseBlock => c.type === "tool_use");
  if (!tool) throw new Error("La IA no devolvió datos de la factura");
  const data = tool.input as FacturaLeida;
  const ids = new Set(opts.catalogo.map((p) => p.id));
  return {
    proveedor: data.proveedor ?? null,
    fecha: data.fecha ?? null,
    numero: data.numero ?? null,
    total: typeof data.total === "number" ? data.total : null,
    renglones: (data.renglones ?? [])
      .filter((r) => r && r.descripcion)
      .map((r) => ({
        descripcion: String(r.descripcion),
        cantidad: Math.max(0, Math.round(Number(r.cantidad) || 0)),
        precioUnitario: typeof r.precioUnitario === "number" ? r.precioUnitario : null,
        total: typeof r.total === "number" ? r.total : null,
        productoId: r.productoId && ids.has(r.productoId) ? r.productoId : null,
        confianza: r.confianza === "alta" || r.confianza === "media" ? r.confianza : "baja",
      })),
  };
}

function mock(catalogo: ProductoCatalogo[]): FacturaLeida {
  const lav = catalogo.find((p) => /lavandina/i.test(p.nombre) && !/gel/i.test(p.nombre));
  const det = catalogo.find((p) => /detergente/i.test(p.nombre));
  return {
    proveedor: "Distribuidora Prueba", fecha: "2026-12-18", numero: "0001-00012345", total: 50000,
    renglones: [
      { descripcion: "LAVANDINA AYUDIN 5LT", cantidad: 4, precioUnitario: 4400, total: 17600, productoId: lav?.id ?? null, confianza: "alta" },
      { descripcion: "DETERGENTE MAGISTRAL 750", cantidad: 3, precioUnitario: 7800, total: 23400, productoId: det?.id ?? null, confianza: "media" },
      { descripcion: "ARTICULO DESCONOCIDO XYZ", cantidad: 1, precioUnitario: 9000, total: 9000, productoId: null, confianza: "baja" },
    ],
  };
}
