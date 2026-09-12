/**
 * Lectura y escritura del panel contra Supabase, con cola para trabajar sin
 * señal.
 *
 * Por qué la cola y no simplemente `await`: el caficultor está en la finca. La
 * señal en una ladera del Quindío va y viene, y el momento en que declara el
 * tueste es justamente cuando está en el beneficiadero y no en la casa. Una app
 * que exija conexión para guardar es una app que no se usa.
 *
 * El trato es: cada cambio se aplica de una vez en pantalla y se encola. La
 * cola vive en `localStorage`, así que sobrevive a que cierre la aplicación o
 * se quede sin batería. Cuando vuelve la señal se vacía en orden.
 *
 * Los conflictos no se resuelven aquí, y es a propósito: cada caficultor es el
 * único que escribe sus propios lotes, así que dos escrituras simultáneas sobre
 * la misma fila solo pasan si tiene la app abierta en dos teléfonos. Gana la
 * última. Lo que sí está protegido —verificación de la carta, fecha de tueste,
 * nivel del catálogo— lo protege la base, no este archivo.
 */

import type { Caficultor, Lote } from "../tipos";
import { supabase } from "../supabase/cliente";
import {
  COLUMNAS_LOTE,
  aCaficultor,
  aFilaCaficultor,
  aFilaLote,
  aLote,
  type FilaCaficultor,
  type FilaLote,
} from "../db/mapeo";

const CLAVE_COLA = "cafeteando.panel.cola.v1";
const CLAVE_CACHE = "cafeteando.panel.cache.v1";

/* -------------------------------------------------------------------------
   Lectura
   ------------------------------------------------------------------------- */

export interface Cargado {
  caficultor: Caficultor;
  lotes: Lote[];
}

/** La ficha del caficultor dueño de la sesión abierta. */
export async function cargarMio(): Promise<Cargado | null> {
  const sb = supabase();

  const { data: sesion } = await sb.auth.getSession();
  const usuarioId = sesion.session?.user.id;
  if (!usuarioId) return null;

  const { data: fila, error } = await sb
    .from("caficultores")
    .select("*")
    .eq("usuario_id", usuarioId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!fila) {
    throw new Error(
      "Su cuenta todavía no está asociada a una finca. Escríbale al equipo de " +
        "CAFETEANDO para terminar la vinculación.",
    );
  }

  const caficultor = aCaficultor(fila as FilaCaficultor);

  const { data: filasLotes, error: errorLotes } = await sb
    .from("lotes")
    .select(COLUMNAS_LOTE)
    .eq("caficultor_id", caficultor.id)
    .order("fecha_tueste_programada", { ascending: false });

  if (errorLotes) throw new Error(errorLotes.message);

  return {
    caficultor,
    lotes: ((filasLotes ?? []) as unknown as FilaLote[]).map(aLote),
  };
}

/* -------------------------------------------------------------------------
   Caché local — para que la app abra con datos aunque no haya señal
   ------------------------------------------------------------------------- */

export function leerCache(): Cargado | null {
  try {
    const bruto = window.localStorage.getItem(CLAVE_CACHE);
    if (!bruto) return null;
    const x = JSON.parse(bruto) as Cargado;
    return x?.caficultor && Array.isArray(x.lotes) ? x : null;
  } catch {
    return null;
  }
}

export function escribirCache(datos: Cargado | null): void {
  try {
    if (datos) {
      window.localStorage.setItem(CLAVE_CACHE, JSON.stringify(datos));
    } else {
      window.localStorage.removeItem(CLAVE_CACHE);
    }
  } catch {
    // Cuota llena o modo privado: se sigue sin caché.
  }
}

/* -------------------------------------------------------------------------
   Cola de escrituras
   ------------------------------------------------------------------------- */

export type Operacion =
  | { tipo: "perfil"; caficultorId: string; parche: Partial<Caficultor> }
  | { tipo: "lote"; loteId: string; parche: Partial<Lote> }
  | { tipo: "crear"; lote: Lote }
  | { tipo: "eliminar"; loteId: string };

export function leerCola(): Operacion[] {
  try {
    const bruto = window.localStorage.getItem(CLAVE_COLA);
    if (!bruto) return [];
    const x = JSON.parse(bruto);
    return Array.isArray(x) ? (x as Operacion[]) : [];
  } catch {
    return [];
  }
}

function escribirCola(cola: Operacion[]): void {
  try {
    window.localStorage.setItem(CLAVE_COLA, JSON.stringify(cola));
  } catch {
    // Sin espacio no se puede prometer durabilidad; el cambio vive en memoria.
  }
}

export function encolar(operacion: Operacion): Operacion[] {
  const cola = [...leerCola(), operacion];
  escribirCola(cola);
  return cola;
}

/* -------------------------------------------------------------------------
   Envío
   ------------------------------------------------------------------------- */

async function enviar(op: Operacion): Promise<void> {
  const sb = supabase();

  switch (op.tipo) {
    case "perfil": {
      const { error } = await sb
        .from("caficultores")
        .update(aFilaCaficultor(op.parche))
        .eq("id", op.caficultorId);
      if (error) throw new Error(error.message);
      return;
    }

    case "lote": {
      const columnas = aFilaLote(op.parche);
      if (Object.keys(columnas).length > 0) {
        const { error } = await sb
          .from("lotes")
          .update(columnas)
          .eq("id", op.loteId);
        if (error) throw new Error(error.message);
      }
      if (op.parche.presentaciones) {
        await reemplazarPresentaciones(op.loteId, op.parche.presentaciones);
      }
      return;
    }

    case "crear": {
      const { error } = await sb
        .from("lotes")
        .insert({
          id: op.lote.id,
          caficultor_id: op.lote.caficultorId,
          ...aFilaLote(op.lote),
        });
      if (error) throw new Error(error.message);
      if (op.lote.presentaciones.length > 0) {
        await reemplazarPresentaciones(op.lote.id, op.lote.presentaciones);
      }
      return;
    }

    case "eliminar": {
      const { error } = await sb.from("lotes").delete().eq("id", op.loteId);
      if (error) throw new Error(error.message);
      return;
    }
  }
}

/**
 * Las presentaciones se reemplazan enteras en lugar de compararse una por una.
 * Son tres o cuatro filas por lote: el diff costaría más de lo que ahorra.
 */
async function reemplazarPresentaciones(
  loteId: string,
  presentaciones: Lote["presentaciones"],
): Promise<void> {
  const sb = supabase();

  const { error: errorBorrado } = await sb
    .from("presentaciones")
    .delete()
    .eq("lote_id", loteId);
  if (errorBorrado) throw new Error(errorBorrado.message);

  if (presentaciones.length === 0) return;

  const { error } = await sb.from("presentaciones").insert(
    presentaciones.map((p, orden) => ({
      lote_id: loteId,
      tipo: p.tipo,
      gramos: p.gramos,
      precio: p.precio,
      orden,
    })),
  );
  if (error) throw new Error(error.message);
}

export interface ResultadoVaciado {
  /** Operaciones que quedaron sin enviar */
  pendientes: number;
  /** Null si todo salió, o el motivo por el que se detuvo */
  error: string | null;
}

/**
 * Vacía la cola en orden y se detiene en el primer error.
 *
 * Detenerse es deliberado: las operaciones están ordenadas y saltarse una
 * dejaría el teléfono y la base contando historias distintas. Si el error es de
 * red, el siguiente intento reanuda donde quedó; si es un rechazo de la base
 * —una regla que el cliente no puede saltarse— la operación se descarta, porque
 * reintentarla para siempre bloquearía todo lo que venga detrás.
 */
export async function vaciarCola(): Promise<ResultadoVaciado> {
  let cola = leerCola();

  while (cola.length > 0) {
    try {
      await enviar(cola[0]);
      cola = cola.slice(1);
      escribirCola(cola);
    } catch (e) {
      const motivo = e instanceof Error ? e.message : String(e);

      if (esRechazoDeLaBase(motivo)) {
        cola = cola.slice(1);
        escribirCola(cola);
        return { pendientes: cola.length, error: motivo };
      }

      return { pendientes: cola.length, error: motivo };
    }
  }

  return { pendientes: 0, error: null };
}

/**
 * Distingue "no hay señal" de "la base dijo que no".
 *
 * Lo primero se reintenta; lo segundo no tiene por qué mejorar con el tiempo y
 * reintentarlo taparía la cola.
 */
function esRechazoDeLaBase(motivo: string): boolean {
  const red = /fetch|network|timeout|failed to fetch|econn/i;
  return !red.test(motivo);
}

export function limpiarLocal(): void {
  try {
    window.localStorage.removeItem(CLAVE_COLA);
    window.localStorage.removeItem(CLAVE_CACHE);
  } catch {
    // Nada que hacer.
  }
}
