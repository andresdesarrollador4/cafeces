"use client";

/**
 * Carrito de la Fase 0.
 *
 * Vive solo en el navegador, sobre localStorage. No hay backend ni sesión.
 * Existe porque el umbral de envío gratis de $145.000 es una decisión central
 * del modelo (sección 6.6) y no se puede evaluar visualmente sin un carrito
 * que sume de verdad.
 *
 * El estado real vive en `lib/almacen-carrito.ts`; aquí solo se expone a los
 * componentes y se derivan los totales.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ItemCarrito, Lote, Presentacion } from "@/lib/tipos";
import { loteporSlug } from "@/lib/datos";
import { calcularEnvio, type ResumenEnvio } from "@/lib/negocio";
import {
  escribir,
  itemsActuales,
  obtenerInstantanea,
  obtenerInstantaneaServidor,
  suscribir,
} from "@/lib/almacen-carrito";

export interface LineaCarrito extends ItemCarrito {
  lote: Lote;
  presentacion: Presentacion;
  importe: number;
}

interface ContextoCarrito {
  items: ItemCarrito[];
  lineas: LineaCarrito[];
  unidades: number;
  resumen: ResumenEnvio;
  listo: boolean;
  agregar: (item: ItemCarrito) => void;
  cambiarCantidad: (item: ItemCarrito, cantidad: number) => void;
  quitar: (item: ItemCarrito) => void;
  vaciar: () => void;
}

const Contexto = createContext<ContextoCarrito | null>(null);

function mismaLinea(a: ItemCarrito, b: ItemCarrito): boolean {
  return a.loteSlug === b.loteSlug && a.tipo === b.tipo && a.gramos === b.gramos;
}

export function ProveedorCarrito({ children }: { children: React.ReactNode }) {
  const { items, listo } = useSyncExternalStore(
    suscribir,
    obtenerInstantanea,
    obtenerInstantaneaServidor,
  );

  const agregar = useCallback((nuevo: ItemCarrito) => {
    const actuales = itemsActuales();
    const i = actuales.findIndex((x) => mismaLinea(x, nuevo));
    if (i === -1) {
      escribir([...actuales, nuevo]);
      return;
    }
    const copia = [...actuales];
    copia[i] = { ...copia[i], cantidad: copia[i].cantidad + nuevo.cantidad };
    escribir(copia);
  }, []);

  const cambiarCantidad = useCallback(
    (objetivo: ItemCarrito, cantidad: number) => {
      const actuales = itemsActuales();
      escribir(
        cantidad <= 0
          ? actuales.filter((x) => !mismaLinea(x, objetivo))
          : actuales.map((x) =>
              mismaLinea(x, objetivo) ? { ...x, cantidad } : x,
            ),
      );
    },
    [],
  );

  const quitar = useCallback((objetivo: ItemCarrito) => {
    escribir(itemsActuales().filter((x) => !mismaLinea(x, objetivo)));
  }, []);

  const vaciar = useCallback(() => escribir([]), []);

  const lineas = useMemo<LineaCarrito[]>(() => {
    return items.flatMap((item) => {
      const lote = loteporSlug(item.loteSlug);
      if (!lote) return [];
      const presentacion = lote.presentaciones.find(
        (p) => p.tipo === item.tipo && p.gramos === item.gramos,
      );
      if (!presentacion) return [];
      return [
        {
          ...item,
          lote,
          presentacion,
          importe: presentacion.precio * item.cantidad,
        },
      ];
    });
  }, [items]);

  const subtotal = useMemo(
    () => lineas.reduce((suma, l) => suma + l.importe, 0),
    [lineas],
  );

  const valor = useMemo<ContextoCarrito>(
    () => ({
      items,
      lineas,
      unidades: lineas.reduce((n, l) => n + l.cantidad, 0),
      resumen: calcularEnvio(subtotal),
      listo,
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
    }),
    [items, lineas, subtotal, listo, agregar, cambiarCantidad, quitar, vaciar],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCarrito(): ContextoCarrito {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useCarrito debe usarse dentro de <ProveedorCarrito>");
  }
  return contexto;
}
