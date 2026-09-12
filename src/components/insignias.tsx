/**
 * Insignias del catálogo.
 *
 * Todas derivan su contenido de un cálculo, nunca de un texto escrito a mano.
 * Es la regla transversal de ARQUITECTURA-TECNICA.md, sección 5.
 */

import type { Lote, NivelCatalogo, TipoMolienda } from "@/lib/tipos";
import { estadoFrescura, nombreNivel } from "@/lib/negocio";
import { puntaje as fmtPuntaje } from "@/lib/formato";
import { GranoDeCafe } from "./marca";

/* -------------------------------------------------------------------------
   Frescura
   ------------------------------------------------------------------------- */

const TONOS = {
  recien: "bg-verde text-crema",
  fresco: "bg-verde-claro text-verde",
  limite: "bg-oro-claro text-oro",
  vencido: "bg-pergamino text-tinta-suave",
} as const;

export function InsigniaFrescura({
  lote,
  tipo = "grano",
  className = "",
}: {
  lote: Lote;
  tipo?: TipoMolienda;
  className?: string;
}) {
  const estado = estadoFrescura(lote, tipo);

  return (
    <span
      className={`versalita inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${TONOS[estado.tono]} ${className}`}
    >
      {estado.tono === "recien" && (
        <span
          className="size-1.5 rounded-full bg-current opacity-80"
          aria-hidden="true"
        />
      )}
      {estado.etiqueta}
    </span>
  );
}

/* -------------------------------------------------------------------------
   Nivel de catálogo
   ------------------------------------------------------------------------- */

export function InsigniaNivel({
  nivel,
  className = "",
}: {
  nivel: NivelCatalogo;
  className?: string;
}) {
  const esReserva = nivel === "reserva";
  return (
    <span
      className={`versalita inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
        esReserva
          ? "border-oro/35 bg-oro-claro text-oro"
          : "border-linea-fuerte bg-hueso text-tostado"
      } ${className}`}
    >
      <GranoDeCafe className="size-2.5" />
      {nombreNivel(nivel)}
    </span>
  );
}

/* -------------------------------------------------------------------------
   Puntaje SCA — el nivel es marketing, el puntaje es la prueba (sección 6.7)
   ------------------------------------------------------------------------- */

export function InsigniaPuntaje({
  valor,
  tamano = "md",
  className = "",
}: {
  valor: number;
  tamano?: "sm" | "md" | "lg";
  className?: string;
}) {
  const escalas = {
    sm: "text-base px-2 py-0.5",
    md: "text-xl px-2.5 py-1",
    lg: "text-3xl px-3 py-1.5",
  } as const;

  return (
    <span
      className={`cifra titular inline-flex items-baseline gap-1 rounded-md border border-linea-fuerte bg-crema tabular-nums text-espresso ${escalas[tamano]} ${className}`}
      title={`${fmtPuntaje(valor)} puntos SCA`}
    >
      {fmtPuntaje(valor)}
      <span className="versalita text-tinta-suave">SCA</span>
    </span>
  );
}

/* -------------------------------------------------------------------------
   Estado del lote
   ------------------------------------------------------------------------- */

const ESTADOS: Record<Lote["estado"], { texto: string; clase: string }> = {
  borrador: { texto: "Borrador", clase: "bg-pergamino text-tinta-suave" },
  en_revision: { texto: "En revisión", clase: "bg-oro-claro text-oro" },
  verificado: { texto: "Verificado", clase: "bg-hueso text-tostado" },
  preventa_abierta: { texto: "Preventa abierta", clase: "bg-cobre text-crema" },
  preventa_cerrada: {
    texto: "Preventa cerrada",
    clase: "bg-pergamino text-tostado",
  },
  tostado: { texto: "Tostado", clase: "bg-verde text-crema" },
  despachado: { texto: "Despachado", clase: "bg-pergamino text-tinta-suave" },
};

export function InsigniaEstado({
  estado,
  className = "",
}: {
  estado: Lote["estado"];
  className?: string;
}) {
  const { texto, clase } = ESTADOS[estado];
  return (
    <span
      className={`versalita inline-block rounded-full px-2.5 py-1 ${clase} ${className}`}
    >
      {texto}
    </span>
  );
}
