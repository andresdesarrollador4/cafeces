/**
 * Estado de preventa de un lote.
 *
 * "Tueste del 20 de agosto — quedan 12 bolsas" es marketing honesto, no
 * urgencia artificial: el cupo es real y se agota. MODELO-DE-NEGOCIO.md, 6.3.
 */

import type { Lote } from "@/lib/tipos";
import { cupoRestante, porcentajeCupo, diasHasta } from "@/lib/negocio";
import { fechaLarga } from "@/lib/formato";

export function BarraCupo({
  lote,
  compacta = false,
}: {
  lote: Lote;
  compacta?: boolean;
}) {
  const restan = cupoRestante(lote);
  const porcentaje = porcentajeCupo(lote);
  const dias = diasHasta(lote.fechaTuesteProgramada);
  const agotado = restan === 0;
  const escaso = !agotado && restan <= Math.max(5, lote.cupoBolsas * 0.15);

  return (
    <div className={compacta ? "" : "rounded-lg border border-linea bg-hueso p-4"}>
      <div className="flex items-baseline justify-between gap-3">
        <p className={compacta ? "text-xs text-tinta-suave" : "text-sm text-tostado"}>
          Tueste del{" "}
          <span className="font-medium text-espresso">
            {fechaLarga(lote.fechaTuesteProgramada)}
          </span>
        </p>
        <p
          className={`cifra shrink-0 text-xs font-semibold ${
            agotado ? "text-tinta-suave" : escaso ? "text-cobre" : "text-verde"
          }`}
        >
          {agotado
            ? "Cupo completo"
            : `Quedan ${restan} ${restan === 1 ? "bolsa" : "bolsas"}`}
        </p>
      </div>

      <div
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-pergamino"
        role="progressbar"
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Preventa vendida al ${porcentaje} por ciento`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${
            agotado ? "bg-tinta-suave" : escaso ? "bg-cobre" : "bg-verde"
          }`}
          style={{ width: `${porcentaje}%` }}
        />
      </div>

      {!compacta && (
        <p className="mt-2.5 text-xs text-tinta-suave">
          {agotado
            ? "La preventa de este lote se cerró. El siguiente tueste se anuncia en el calendario."
            : dias <= 0
              ? "La preventa cierra hoy."
              : `Cierra en ${dias} ${dias === 1 ? "día" : "días"} · ${porcentaje}% vendido de ${lote.cupoBolsas} bolsas`}
        </p>
      )}
    </div>
  );
}
