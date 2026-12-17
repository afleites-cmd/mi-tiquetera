import type { TicketStatus } from "@/generated/prisma/enums";
import { ESTADO } from "./EstadoBadge";
import { fmtDias } from "@/lib/format";

/**
 * Cuánto tiempo pasó el ticket en cada estado, a partir del historial de transiciones.
 * El estado actual cuenta hasta ahora.
 */
export function TiemposPorEtapa({
  history,
  createdAt,
  status,
}: {
  history: { toStatus: TicketStatus; at: string }[];
  createdAt: string;
  status: TicketStatus;
}) {
  // Segmentos: [estado, desde, hasta]
  const hist = history.filter((h) => h.at >= createdAt).sort((a, b) => a.at.localeCompare(b.at));
  // Si la primera transición es en el mismo instante de la carga (importados), ese es el estado inicial.
  const puntos = hist.length && hist[0].at === createdAt ? hist : [{ toStatus: "NUEVO" as TicketStatus, at: createdAt }, ...hist];
  if (puntos[puntos.length - 1].toStatus !== status) puntos.push({ toStatus: status, at: new Date().toISOString() });
  const segs: { estado: TicketStatus; dias: number; actual: boolean }[] = [];
  for (let i = 0; i < puntos.length; i++) {
    const desde = new Date(puntos[i].at).getTime();
    const hasta = i + 1 < puntos.length ? new Date(puntos[i + 1].at).getTime() : Date.now();
    const dias = Math.max(0, Math.round((hasta - desde) / 86_400_000));
    const prev = segs[segs.length - 1];
    if (prev && prev.estado === puntos[i].toStatus) prev.dias += dias; // mismo estado consecutivo
    else segs.push({ estado: puntos[i].toStatus, dias, actual: i + 1 === puntos.length });
  }
  const total = segs.reduce((s, x) => s + x.dias, 0);
  const terminado = status === "FINALIZADO";

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {segs.map((s, i) => (
          <div key={i} className={`rounded-lg border px-3 py-2 text-sm ${s.actual && !terminado ? "border-blue-300 bg-blue-50" : "border-gray-200 bg-gray-50"}`}>
            <div className="text-xs text-gray-500">{ESTADO[s.estado].label}{s.actual && !terminado && " (actual)"}</div>
            <div className="font-semibold">{fmtDias(s.dias)}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-500">
        {terminado ? `Ciclo completo: ${fmtDias(total)} desde la carga hasta el pago.` : `Lleva ${fmtDias(total)} desde la carga.`}
      </p>
    </div>
  );
}
