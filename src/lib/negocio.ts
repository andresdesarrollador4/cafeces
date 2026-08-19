/**
 * Reglas de negocio de CAFETEANDO, en un solo lugar.
 *
 * Todas las cifras salen de MODELO-DE-NEGOCIO.md. Cuando una decisión cambie
 * allá, se cambia aquí y no en las vistas.
 *
 * Regla transversal: la frescura SIEMPRE se calcula, nunca se escribe a mano.
 */

import type { Lote, NivelCatalogo, TipoMolienda } from "./tipos";

/* -------------------------------------------------------------------------
   Constantes del modelo
   ------------------------------------------------------------------------- */

/** Sección 6.6 — envío gratis sobre este valor */
export const UMBRAL_ENVIO_GRATIS = 145_000;

/** Sección 6.6 — tope que la plataforma aporta por envío */
export const APORTE_PLATAFORMA_ENVIO = 3_500;

/** Sección 6.6 — supuesto de costo de courier nacional */
export const COSTO_ENVIO = 13_000;

/** Sección 5.3 — comisión del canal en línea para caficultores fundadores */
export const COMISION_FUNDADOR = 0.12;

/** Sección 5.2 — tarifa fundador mensual */
export const TARIFA_FUNDADOR = 65_000;

/** Sección 6.3 — ventana con etiqueta "Recién tostado" */
export const DIAS_RECIEN_TOSTADO = 5;

/** Sección 6.3 — vigencia de la promesa de frescura en grano */
export const DIAS_FRESCURA_GRANO = 20;

/** Sección 6.4 — ventana más corta para molido: se muele al despachar */
export const DIAS_FRESCURA_MOLIDO = 10;

/** Sección 6.7 — puntaje mínimo para entrar al catálogo */
export const PUNTAJE_MINIMO = 80;

/** Sección 6.7 — piso del nivel Reserva */
export const PUNTAJE_RESERVA = 84;

/* -------------------------------------------------------------------------
   Tiempo
   ------------------------------------------------------------------------- */

function aMedianoche(fecha: Date): number {
  return new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate(),
  ).getTime();
}

const UN_DIA = 86_400_000;

/** Días completos transcurridos desde una fecha. Negativo si es futura. */
export function diasDesde(iso: string, hoy = new Date()): number {
  return Math.round((aMedianoche(hoy) - aMedianoche(new Date(iso))) / UN_DIA);
}

/** Días completos que faltan para una fecha. Negativo si ya pasó. */
export function diasHasta(iso: string, hoy = new Date()): number {
  return -diasDesde(iso, hoy);
}

/* -------------------------------------------------------------------------
   Frescura — el corazón de la promesa
   ------------------------------------------------------------------------- */

export type TonoFrescura = "recien" | "fresco" | "limite" | "vencido";

export interface EstadoFrescura {
  /** Null cuando el lote todavía no se ha tostado */
  dias: number | null;
  etiqueta: string;
  tono: TonoFrescura;
  vigente: boolean;
}

/**
 * Calcula el estado de frescura de un lote ya tostado.
 * La ventana del molido es más corta porque al moler queda expuesta toda la
 * superficie del grano — sección 6.4.
 */
export function estadoFrescura(
  lote: Lote,
  tipo: TipoMolienda = "grano",
  hoy = new Date(),
): EstadoFrescura {
  if (!lote.fechaTuesteDeclarada) {
    return {
      dias: null,
      etiqueta: "Se tuesta para usted",
      tono: "recien",
      vigente: true,
    };
  }

  const dias = diasDesde(lote.fechaTuesteDeclarada, hoy);
  const limite = tipo === "molido" ? DIAS_FRESCURA_MOLIDO : DIAS_FRESCURA_GRANO;

  if (dias <= DIAS_RECIEN_TOSTADO) {
    return { dias, etiqueta: "Recién tostado", tono: "recien", vigente: true };
  }
  if (dias <= limite) {
    return {
      dias,
      etiqueta: `Tostado hace ${dias} días`,
      tono: dias > limite - 5 ? "limite" : "fresco",
      vigente: true,
    };
  }
  return {
    dias,
    etiqueta: `Fuera de ventana · ${dias} días`,
    tono: "vencido",
    vigente: false,
  };
}

/* -------------------------------------------------------------------------
   Catálogo
   ------------------------------------------------------------------------- */

/** El nivel se deriva del puntaje, nunca se asigna a mano — sección 6.7 */
export function nivelPorPuntaje(puntaje: number): NivelCatalogo {
  return puntaje >= PUNTAJE_RESERVA ? "reserva" : "origen";
}

export function nombreNivel(nivel: NivelCatalogo): string {
  return nivel === "reserva" ? "Selección Reserva" : "Selección Origen";
}

export function rangoNivel(nivel: NivelCatalogo): string {
  return nivel === "reserva" ? "84 en adelante" : "80 – 83,9";
}

/* -------------------------------------------------------------------------
   Preventa
   ------------------------------------------------------------------------- */

export function cupoRestante(lote: Lote): number {
  return Math.max(0, lote.cupoBolsas - lote.cupoVendido);
}

export function porcentajeCupo(lote: Lote): number {
  if (lote.cupoBolsas === 0) return 0;
  return Math.min(100, Math.round((lote.cupoVendido / lote.cupoBolsas) * 100));
}

export function preventaAbierta(lote: Lote): boolean {
  return lote.estado === "preventa_abierta" && cupoRestante(lote) > 0;
}

/** Precio de entrada del lote, usado en tarjetas de catálogo */
export function precioDesde(lote: Lote): number {
  return Math.min(...lote.presentaciones.map((p) => p.precio));
}

/* -------------------------------------------------------------------------
   Carrito y envío — sección 6.6
   ------------------------------------------------------------------------- */

export interface ResumenEnvio {
  subtotal: number;
  envio: number;
  total: number;
  gratis: boolean;
  faltante: number;
}

export function calcularEnvio(subtotal: number): ResumenEnvio {
  const gratis = subtotal >= UMBRAL_ENVIO_GRATIS;
  const envio = gratis ? 0 : COSTO_ENVIO;
  return {
    subtotal,
    envio,
    total: subtotal + envio,
    gratis,
    faltante: Math.max(0, UMBRAL_ENVIO_GRATIS - subtotal),
  };
}

/** Progreso hacia el envío gratis, para la barra del carrito */
export function progresoEnvioGratis(subtotal: number): number {
  return Math.min(100, Math.round((subtotal / UMBRAL_ENVIO_GRATIS) * 100));
}
