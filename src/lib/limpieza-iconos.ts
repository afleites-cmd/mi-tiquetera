/** Pictograma por categoría para productos sin foto propia (en /public/limpieza). */
const SLUGS: Record<string, string> = {
  "lavandina": "lavandina", "detergente": "detergente", "desinfectante": "desinfectante", "perfume de piso": "perfume-de-piso",
  "aromatizantes": "aromatizantes", "limpieza general": "limpieza-general", "baño": "bano", "limpiavidrios": "limpiavidrios",
  "alcohol": "alcohol", "jabón de manos": "jabon-de-manos", "papel higiénico": "papel-higienico", "toallas de papel": "toallas-de-papel",
  "bolsas de residuos": "bolsas-de-residuos", "esponjas": "esponjas", "paños y rejillas": "panos-y-rejillas", "trapos de piso": "trapos-de-piso",
  "guantes": "guantes", "escobas y escobillones": "escobas-y-escobillones", "secadores de piso": "secadores-de-piso", "mopas": "mopas",
  "pilas": "pilas", "insecticidas": "insecticidas", "otros": "otros",
};
export function iconoCategoria(nombre: string): string {
  const n = nombre.trim().toLowerCase();
  const slug = SLUGS[n] ?? Object.entries(SLUGS).find(([k]) => n.includes(k) || k.includes(n))?.[1] ?? "otros";
  return `/limpieza/${slug}.png`;
}
