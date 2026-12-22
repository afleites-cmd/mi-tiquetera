/** Pictograma por categoría para productos sin foto propia (en /public/limpieza). */
const SLUGS: Record<string, string> = {
  "lavandina": "lavandina", "detergente": "detergente", "desinfectante": "desinfectante", "perfume de piso": "perfume-de-piso",
  "aromatizantes": "aromatizantes", "limpieza general": "limpieza-general", "baño": "bano", "limpiavidrios": "limpiavidrios",
  "alcohol": "alcohol", "jabón de manos": "jabon-de-manos", "papel higiénico": "papel-higienico", "toallas de papel": "toallas-de-papel",
  "bolsas de residuos": "bolsas-de-residuos", "esponjas": "esponjas", "paños y rejillas": "panos-y-rejillas", "trapos de piso": "trapos-de-piso",
  "guantes": "guantes", "escobas y escobillones": "escobas-y-escobillones", "secadores de piso": "secadores-de-piso", "mopas": "mopas",
  "pilas": "pilas", "insecticidas": "insecticidas", "otros": "otros",
};
const SLUGS_PAP: Record<string, string> = {
  "hojas y resmas": "hojas", "lapiceras y lápices": "lapiceras", "resaltadores y marcadores": "resaltadores", "carpetas y folios": "carpetas",
  "cuadernos y blocks": "cuadernos", "sobres y etiquetas": "sobres", "clips, broches y abrochadoras": "clips", "cintas y adhesivos": "cintas",
  "tóner y cartuchos": "toner", "sellos y tintas": "sellos", "pilas": "pilas", "otros": "otros",
};
export function iconoCategoria(nombre: string, area: "LIMPIEZA" | "PAPELERIA" = "LIMPIEZA"): string {
  const n = nombre.trim().toLowerCase();
  if (area === "PAPELERIA") {
    const slug = SLUGS_PAP[n] ?? Object.entries(SLUGS_PAP).find(([k]) => n.includes(k) || k.includes(n))?.[1] ?? "otros";
    return `/icons/papeleria/${slug}.png`;
  }
  const slug = SLUGS[n] ?? Object.entries(SLUGS).find(([k]) => n.includes(k) || k.includes(n))?.[1] ?? "otros";
  return `/icons/limpieza/${slug}.png`;
}
