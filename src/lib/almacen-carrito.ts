/**
 * Almacén externo del carrito, sobre localStorage.
 *
 * Está fuera de React a propósito: localStorage es un sistema externo y la
 * forma correcta de leerlo desde componentes es `useSyncExternalStore`, no un
 * efecto que llame a setState en el montaje.
 *
 * En el servidor la instantánea siempre es el carrito vacío, de modo que el
 * HTML renderizado coincide con la hidratación y React reconcilia después con
 * el contenido real del navegador.
 */

import type { ItemCarrito } from "./tipos";

const CLAVE = "cafeteando.carrito.v1";

export interface InstantaneaCarrito {
  items: ItemCarrito[];
  /** Falso hasta que se leyó localStorage — evita parpadeos de "carrito vacío" */
  listo: boolean;
}

const VACIO: InstantaneaCarrito = { items: [], listo: false };

let actual: InstantaneaCarrito = VACIO;
const oyentes = new Set<() => void>();

function esItemValido(x: unknown): x is ItemCarrito {
  if (typeof x !== "object" || x === null) return false;
  const i = x as Record<string, unknown>;
  return (
    typeof i.loteSlug === "string" &&
    (i.tipo === "grano" || i.tipo === "molido") &&
    typeof i.gramos === "number" &&
    typeof i.cantidad === "number" &&
    i.cantidad > 0
  );
}

// Se ejecuta una sola vez, al importar el módulo en el navegador
if (typeof window !== "undefined") {
  let recuperados: ItemCarrito[] = [];
  try {
    const bruto = window.localStorage.getItem(CLAVE);
    if (bruto) {
      const analizado: unknown = JSON.parse(bruto);
      if (Array.isArray(analizado)) recuperados = analizado.filter(esItemValido);
    }
  } catch {
    // Un carrito ilegible se descarta sin ruido
  }
  actual = { items: recuperados, listo: true };
}

export function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

export function obtenerInstantanea(): InstantaneaCarrito {
  return actual;
}

export function obtenerInstantaneaServidor(): InstantaneaCarrito {
  return VACIO;
}

export function escribir(items: ItemCarrito[]): void {
  actual = { items, listo: true };
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(items));
  } catch {
    // Modo privado o cuota llena: el carrito solo vive en memoria
  }
  for (const oyente of oyentes) oyente();
}

export function itemsActuales(): ItemCarrito[] {
  return actual.items;
}
