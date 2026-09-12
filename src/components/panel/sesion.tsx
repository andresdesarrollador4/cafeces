"use client";

/**
 * Sesión del panel del caficultor.
 *
 * Expone a las vistas el caficultor de la sesión abierta, sus lotes y las
 * acciones de escritura. El estado vive en `lib/almacen-panel.ts`, que es
 * quien sabe si detrás hay base de datos o si se está corriendo la maqueta.
 * Las pantallas no preguntan: escriben igual en los dos casos.
 */

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import type { Caficultor, Lote } from "@/lib/tipos";
import {
  crearLote,
  descartarCambios,
  eliminarLote,
  guardarLote,
  guardarPerfil,
  ingresarConCorreo,
  ingresarSimulado,
  loteDelPanel,
  obtenerInstantanea,
  obtenerInstantaneaServidor,
  salir,
  sincronizar,
  suscribir,
  type EstadoPanel,
} from "@/lib/almacen-panel";

interface ContextoPanel {
  /** Falso mientras no se ha leído el almacenamiento del dispositivo */
  listo: boolean;
  /** Verdadero cuando hay base de datos detrás; falso en la maqueta */
  conectado: boolean;
  caficultor: Caficultor | null;
  lotes: Lote[];
  lote: (id: string) => Lote | undefined;

  /** Cambios hechos en este dispositivo que todavía no llegaron a la base */
  pendientes: number;
  sincronizando: boolean;
  error: string | null;

  /** Entrada real, con la cuenta que entrega el equipo en la vinculación */
  ingresarConCorreo: (correo: string, clave: string) => Promise<void>;
  /** Entrada de la maqueta: se escoge un caficultor, sin contraseña */
  ingresarSimulado: (caficultorId: string) => void;
  salir: () => Promise<void>;
  sincronizar: () => Promise<void>;

  guardarPerfil: (parche: Partial<Caficultor>) => void;
  guardarLote: (loteId: string, parche: Partial<Lote>) => void;
  crearLote: (lote: Lote) => void;
  eliminarLote: (loteId: string) => void;
  descartarCambios: () => Promise<void>;
  estado: EstadoPanel;
}

const Contexto = createContext<ContextoPanel | null>(null);

export function ProveedorPanel({ children }: { children: React.ReactNode }) {
  const estado = useSyncExternalStore(
    suscribir,
    obtenerInstantanea,
    obtenerInstantaneaServidor,
  );

  const valor = useMemo<ContextoPanel>(
    () => ({
      listo: estado.listo,
      conectado: estado.conectado,
      caficultor: estado.caficultor,
      lotes: estado.lotes,
      lote: (loteId) => loteDelPanel(estado, loteId),
      pendientes: estado.pendientes,
      sincronizando: estado.sincronizando,
      error: estado.error,
      ingresarConCorreo,
      ingresarSimulado,
      salir,
      sincronizar,
      guardarPerfil,
      guardarLote,
      crearLote,
      eliminarLote,
      descartarCambios,
      estado,
    }),
    [estado],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePanel(): ContextoPanel {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("usePanel debe usarse dentro de <ProveedorPanel>");
  }
  return contexto;
}
