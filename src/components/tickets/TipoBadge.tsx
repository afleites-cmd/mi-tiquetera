import type { TicketType } from "@/generated/prisma/enums";

export function TipoBadge({ type, size = "sm" }: { type: TicketType; size?: "sm" | "xs" }) {
  const cls = type === "OBRA" ? "bg-indigo-100 text-indigo-800 border-indigo-200" : "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full border font-semibold uppercase tracking-wide ${cls} ${size === "xs" ? "px-1.5 py-0 text-[10px]" : "px-2 py-0.5 text-xs"}`}>
      {type === "OBRA" ? "Obra" : "Mantenimiento"}
    </span>
  );
}
