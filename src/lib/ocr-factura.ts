// OCR básico en el navegador (tesseract.js) + emparejado heurístico con el catálogo.
// Corre todo en el dispositivo del usuario: no usa servicios externos ni claves.
export interface RenglonLeido {
  descripcion: string;
  cantidad: number;
  precioUnitario: number | null;
  total: number | null;
  /** id del producto del catálogo que mejor coincide, o null */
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

export interface ProductoMatch { id: string; nombre: string; categoria: string; presentacion: string | null; marca: string | null }

/** Sinónimos y palabras clave por producto (nombres típicos en facturas argentinas). */
const SINONIMOS: [RegExp, RegExp][] = [
  // [patrón en la línea de la factura, patrón que debe cumplir el nombre del producto del catálogo]
  [/lavandina|hipoclorito|ayud[ií]n|querub[ií]n/i, /lavandina/i],
  [/\bgel\b/i, /gel/i],
  [/detergente|magistral|\bcif\b.*(lim[oó]n|detergente)/i, /detergente/i],
  [/lysoform|desinfectante/i, /lysoform|desinfectante/i],
  [/desodorante|perfume.*piso|procenex|poett|arom[aá]tico.*piso/i, /desodorante de piso|perfume de piso/i],
  [/saphirus|aromatizante|glade|air ?wick/i, /saphirus|aromatizante/i],
  [/blem|lustramuebles/i, /blem/i],
  [/cif.*crema|limpiador.*cremoso|crema.*limpiadora/i, /cif crema/i],
  [/cif.*ba[ñn]o|antihongos|sarro/i, /cif de ba[ñn]o/i],
  [/harpic|inodoro/i, /harpic/i],
  [/jab[oó]n.*blanco|jab[oó]n.*pan/i, /jab[oó]n blanco/i],
  [/jab[oó]n.*l[ií]quido|jab[oó]n.*manos/i, /jab[oó]n l[ií]quido/i],
  [/alcohol.*gel/i, /alcohol en gel/i],
  [/alcohol(?!.*gel)/i, /alcohol et[ií]lico/i],
  [/atomizador|rociador|gatillo/i, /atomizador/i],
  [/guante.*(descart|l[aá]tex|nitrilo)/i, /descartables/i],
  [/guante/i, /guantes de limpieza/i],
  [/rejilla/i, /rejilla/i],
  [/balerina|bayeta|valerina/i, /balerina/i],
  [/trapo.*piso/i, /trapo de piso/i],
  [/franela/i, /franela/i],
  [/microfibra/i, /microfibra/i],
  [/repasador/i, /repasador/i],
  [/esponja.*(acero|metal)|virulana/i, /esponja de acero/i],
  [/esponja/i, /esponja para platos/i],
  [/pila.*aaa|aaa/i, /pilas aaa/i],
  [/pila.*aa|\baa\b/i, /pilas aa/i],
  [/bolsa.*45\s*[x×]\s*60|45x60/i, /45x60/i],
  [/bolsa.*50\s*[x×]\s*70|50x70/i, /50x70/i],
  [/bolsa.*90\s*[x×]\s*110|90x110/i, /90x110/i],
  [/bolsa.*90\s*[x×]\s*120|90x120|consorcio/i, /90x120/i],
  [/papel.*hig.*(300|rollo|jumbo)|jumbo|rollo gigante/i, /rollo grande/i],
  [/papel.*hig/i, /papel higi[eé]nico$/i],
  [/toalla.*(blanca|rollo|intercal)|bobina/i, /toalla blanca/i],
  [/toalla.*marr[oó]n|toalla.*20/i, /toalla marr[oó]n/i],
  [/secador/i, /secador/i],
  [/escobill[oó]n/i, /escobill[oó]n/i],
  [/escoba/i, /escoba/i],
  [/palo/i, /palo/i],
  [/mopa.*rep|repuesto.*mopa/i, /mopa repuesto/i],
  [/mopa/i, /mopa completa/i],
  [/raid.*(mosca|mosquito)|insecticida/i, /raid moscas/i],
  [/raid.*(casa|jard[ií]n)|repelente.*ambiente/i, /raid olor/i],
  [/embudo/i, /embudo/i],
  [/limpiavidrio|vidrio/i, /limpiavidrios/i],
];

const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Encuentra el producto del catálogo que mejor coincide con una línea de factura. */
export function emparejar(linea: string, catalogo: ProductoMatch[]): { id: string | null; confianza: RenglonLeido["confianza"] } {
  const l = normalizar(linea);
  for (const [pat, nombrePat] of SINONIMOS) {
    if (pat.test(l)) {
      const cand = catalogo.find((p) => nombrePat.test(normalizar(p.nombre)) || nombrePat.test(normalizar(p.nombre).replace(/\s*\(.*\)/, "")));
      if (cand) return { id: cand.id, confianza: "media" };
    }
  }
  // Coincidencia por palabras del nombre (≥ 1 palabra significativa de ≥ 5 letras)
  let mejor: { id: string; score: number } | null = null;
  for (const p of catalogo) {
    const palabras = normalizar(`${p.nombre} ${p.marca ?? ""}`).split(/[^a-z0-9]+/).filter((w) => w.length >= 5);
    const score = palabras.filter((w) => l.includes(w)).length;
    if (score > 0 && (!mejor || score > mejor.score)) mejor = { id: p.id, score };
  }
  return mejor ? { id: mejor.id, confianza: "baja" } : { id: null, confianza: "baja" };
}

const MONTO = /(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})|\d+(?:\.\d{1,2})?)/g;
const aNumero = (s: string) => Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/\.(?=\d{3}\b)/g, ""));

/**
 * Convierte el texto OCR en renglones: busca líneas con una descripción y una cantidad
 * (números chicos al principio o antes de "x"/"un"), y toma el último monto como total.
 */
export function parsearTextoFactura(texto: string, catalogo: ProductoMatch[]): FacturaLeida {
  const lineas = texto.split(/\r?\n/).map((s) => s.trim()).filter((s) => s.length >= 4);
  const renglones: RenglonLeido[] = [];
  let proveedor: string | null = null, numero: string | null = null, fecha: string | null = null, total: number | null = null;
  for (const raw of lineas) {
    const l = raw.replace(/\s{2,}/g, " ");
    let esEncabezado = false;
    { const m = l.match(/(?:n[°ºo]\.?|nro\.?|factura|comprobante)[^\d]{0,12}(\d{4,5}\s*-\s*\d{6,8})/i); if (m) { if (!numero) numero = m[1].replace(/\s/g, ""); esEncabezado = true; } }
    { const m = l.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (m) { if (!fecha) { const y = m[3].length === 2 ? `20${m[3]}` : m[3]; fecha = `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; } esEncabezado = true; } }
    if (esEncabezado || /^cant\b|descripci[oó]n.*(unit|total)/i.test(l)) continue;
    if (/^total\b/i.test(l) || /\btotal\s*:?\s*\$?\s*[\d.,]+\s*$/i.test(l)) { const ms = l.match(MONTO); if (ms) total = aNumero(ms[ms.length - 1]); continue; }
    if (/subtotal|iva|percep|descuento|neto|gravado|cae|cuit|ingresos brutos|vencimiento|cond\.? ?venta|remito/i.test(l)) continue;
    if (!proveedor && /s\.?a\.?$|s\.?r\.?l\.?$|distribuidora|limpieza|qu[ií]mica/i.test(l) && !/\d{3}/.test(l)) proveedor = l;
    // descripción: texto con letras; cantidad: número entero chico al inicio o seguido de "x"/"un"/"u"
    const texto_ = l.replace(MONTO, " ").replace(/[^a-záéíóúñü ]/gi, " ").replace(/\s+/g, " ").trim();
    if (texto_.length < 4 || !/[a-z]{4,}/i.test(texto_)) continue;
    let cantidad = 1;
    const mq = l.match(/^(\d{1,3})(?:[,.]\d{1,2})?\s*(?:x|un|u|unid|unidades)?\b/i) ?? l.match(/\b(\d{1,3})\s*(?:x|un\b|unid)/i) ?? l.match(/(?:cant\.?|cantidad)\s*:?\s*(\d{1,3})/i);
    if (mq) cantidad = Number(mq[1]);
    const montos = (l.match(MONTO) ?? []).map(aNumero).filter((n) => n >= 50);
    const tot = montos.length ? montos[montos.length - 1] : null;
    const unit = montos.length >= 2 ? montos[montos.length - 2] : null;
    const { id, confianza } = emparejar(l, catalogo);
    if (!id && montos.length === 0) continue; // ruido (encabezados, direcciones)
    const descripcion = l.replace(/\s*\$?\s*[\d.,]+\s*$/, "").replace(/\s*\$?\s*[\d.,]+\s*$/, "").replace(/^\d{1,3}(?:[,.]\d{1,2})?\s*(?:x|un|u|unid|unidades)?\s*/i, "").trim() || texto_;
    renglones.push({ descripcion, cantidad: Math.min(cantidad, 999), precioUnitario: unit, total: tot, productoId: id, confianza: id ? confianza : "baja" });
  }
  return { proveedor, fecha, numero, total, renglones };
}
