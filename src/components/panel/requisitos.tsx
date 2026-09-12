"use client";

/**
 * Lista de requisitos de publicación.
 *
 * Se usa igual para el perfil y para cada lote. Distingue lo que depende del
 * caficultor de lo que depende del equipo de CAFETEANDO, porque no tiene
 * sentido mostrarle como pendiente algo que él no puede resolver.
 */

import type { Requisito } from "@/lib/negocio";

function Marca({ cumple }: { cumple: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
        cumple ? "bg-verde text-crema" : "border border-linea-fuerte bg-crema"
      }`}
    >
      {cumple && (
        <svg
          viewBox="0 0 20 20"
          className="size-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 10.5 3.5 3.5L15 6.5" />
        </svg>
      )}
    </span>
  );
}

export function ListaRequisitos({
  titulo,
  requisitos,
  descripcion,
}: {
  titulo: string;
  requisitos: Requisito[];
  descripcion?: string;
}) {
  const cumplidos = requisitos.filter((r) => r.cumple).length;
  const porcentaje = Math.round((cumplidos / requisitos.length) * 100);
  const completo = cumplidos === requisitos.length;

  return (
    <section className="rounded-lg border border-linea bg-hueso">
      <header className="border-b border-linea px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="titular text-lg leading-tight">{titulo}</h2>
          <p
            className={`cifra text-sm font-semibold ${completo ? "text-verde" : "text-cobre"}`}
          >
            {cumplidos} de {requisitos.length}
          </p>
        </div>

        {descripcion && (
          <p className="mt-1.5 max-w-2xl text-sm text-tinta-suave">
            {descripcion}
          </p>
        )}

        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-pergamino"
          role="progressbar"
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${porcentaje} por ciento completo`}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${completo ? "bg-verde" : "bg-cobre"}`}
            style={{ width: `${porcentaje}%` }}
          />
        </div>
      </header>

      <ul className="px-5 py-2 sm:px-6">
        {requisitos.map((r) => (
          <li
            key={r.clave}
            className="flex items-start gap-3 border-b border-linea/60 py-3.5 last:border-0"
          >
            <Marca cumple={r.cumple} />
            <div className="min-w-0">
              <p
                className={`text-sm ${r.cumple ? "text-tinta-suave line-through decoration-linea-fuerte" : "text-espresso"}`}
              >
                {r.titulo}
                {r.responsable === "plataforma" && (
                  <span className="versalita ml-2 rounded-full border border-linea-fuerte bg-crema px-2 py-0.5 align-middle text-tinta-suave">
                    lo hace CAFETEANDO
                  </span>
                )}
              </p>
              {!r.cumple && (
                <p className="mt-1 text-xs leading-relaxed text-tinta-suave">
                  {r.detalle}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
