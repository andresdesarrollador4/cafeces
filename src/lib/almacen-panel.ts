/**
 * Almacén del panel del caficultor.
 *
 * Sigue siendo un almacén externo leído con `useSyncExternalStore` —no un
 * efecto que llame a setState en el montaje— y las vistas lo consumen a través
 * de `components/panel/sesion.tsx` sin saber de dónde salen los datos.
 *
 * Trabaja en dos modos, y la diferencia es solo a dónde van a parar las
 * escrituras:
 *
 * - **Conectado**, cuando hay Supabase configurado. Es el modo real: lo que el
 *   caficultor cambia aquí queda en la misma base que lee la tienda, así que su
 *   café aparece en el sitio. Escribe a través de una cola que sobrevive a la
 *   falta de señal — ver `lib/panel/remoto.ts`.
 *
 * - **Simulado**, cuando no la hay. Es la maqueta de la Fase 0: se entra
 *   escogiendo un caficultor, los datos salen de `datos.ts` y los cambios se
 *   guardan en este navegador. Sirve para mostrarle la app a un caficultor
 *   durante la prospección sin depender de que haya proyecto montado.
 *
 * En los dos modos el estado tiene exactamente la misma forma, así que las
 * pantallas del panel son las mismas y no preguntan en cuál están.
 */

import type { Caficultor, Lote } from "./tipos";
import { caficultores, lotesDeCaficultor } from "./datos";
import { estaPublicado } from "./negocio";
import { hayBaseDeDatos, supabase } from "./supabase/cliente";
import {
  cargarMio,
  encolar,
  escribirCache,
  leerCache,
  leerCola,
  limpiarLocal,
  vaciarCola,
  type Operacion,
} from "./panel/remoto";

const CLAVE_SIMULADO = "cafeteando.panel.v2";

export interface EstadoPanel {
  /** Falso hasta que se leyó el almacenamiento local — evita parpadeos */
  listo: boolean;
  /** Verdadero cuando hay base de datos detrás. Falso en la maqueta. */
  conectado: boolean;
  caficultor: Caficultor | null;
  lotes: Lote[];
  /** Hay un vaciado de cola en curso */
  sincronizando: boolean;
  /** Cambios hechos que todavía no llegaron a la base */
  pendientes: number;
  /** Último problema, en la voz del caficultor. Null si todo va bien. */
  error: string | null;
}

const VACIO: EstadoPanel = {
  listo: false,
  conectado: hayBaseDeDatos,
  caficultor: null,
  lotes: [],
  sincronizando: false,
  pendientes: 0,
  error: null,
};

let actual: EstadoPanel = VACIO;
const oyentes = new Set<() => void>();

function fijar(parche: Partial<EstadoPanel>): void {
  actual = { ...actual, ...parche };
  for (const oyente of oyentes) oyente();
}

export function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

export function obtenerInstantanea(): EstadoPanel {
  return actual;
}

export function obtenerInstantaneaServidor(): EstadoPanel {
  return VACIO;
}

/* -------------------------------------------------------------------------
   Modo simulado — persistencia en este navegador

   Se guarda la copia completa del caficultor y sus lotes, no parches sobre
   `datos.ts`. Un caficultor tiene dos o tres lotes: copiarlos enteros cuesta
   unos kilobytes y ahorra toda la maquinaria de mezclar parches, que era la
   parte del código con más filo.
   ------------------------------------------------------------------------- */

interface GuardadoSimulado {
  caficultor: Caficultor;
  lotes: Lote[];
}

function leerSimulado(): GuardadoSimulado | null {
  try {
    const bruto = window.localStorage.getItem(CLAVE_SIMULADO);
    if (!bruto) return null;
    const x = JSON.parse(bruto) as GuardadoSimulado;
    return x?.caficultor && Array.isArray(x.lotes) ? x : null;
  } catch {
    return null;
  }
}

function escribirSimulado(datos: GuardadoSimulado | null): void {
  try {
    if (datos) {
      window.localStorage.setItem(CLAVE_SIMULADO, JSON.stringify(datos));
    } else {
      window.localStorage.removeItem(CLAVE_SIMULADO);
    }
  } catch {
    // Modo privado o cuota llena: los cambios viven solo en memoria.
  }
}

/** Entrada de la maqueta: se escoge un caficultor, sin contraseña. */
export function ingresarSimulado(caficultorId: string): void {
  const caficultor = caficultores.find((c) => c.id === caficultorId);
  if (!caficultor) return;

  const datos: GuardadoSimulado = {
    caficultor,
    lotes: lotesDeCaficultor(caficultorId),
  };
  escribirSimulado(datos);
  fijar({ ...datos, listo: true, error: null });
}

/* -------------------------------------------------------------------------
   Modo conectado
   ------------------------------------------------------------------------- */

export async function ingresarConCorreo(
  correo: string,
  clave: string,
): Promise<void> {
  const { error } = await supabase().auth.signInWithPassword({
    email: correo.trim(),
    password: clave,
  });

  if (error) {
    throw new Error(
      /invalid login credentials/i.test(error.message)
        ? "Correo o contraseña incorrectos."
        : error.message,
    );
  }

  await recargar();
}

/** Trae de la base la ficha del caficultor y sus lotes. */
export async function recargar(): Promise<void> {
  if (!hayBaseDeDatos) return;

  fijar({ sincronizando: true });
  try {
    const datos = await cargarMio();
    if (!datos) {
      fijar({ caficultor: null, lotes: [], listo: true, sincronizando: false });
      return;
    }
    escribirCache(datos);
    fijar({
      caficultor: datos.caficultor,
      lotes: datos.lotes,
      listo: true,
      sincronizando: false,
      error: null,
    });
  } catch (e) {
    // Sin señal se sigue con lo que haya en caché: el panel tiene que abrir.
    fijar({
      listo: true,
      sincronizando: false,
      error: e instanceof Error ? e.message : String(e),
    });
  }
}

/** Encola una escritura, la aplica en pantalla y trata de enviarla ya. */
function registrar(operacion: Operacion): void {
  if (!hayBaseDeDatos) return;
  const cola = encolar(operacion);
  fijar({ pendientes: cola.length });
  void sincronizar();
}

let sincronizando = false;

export async function sincronizar(): Promise<void> {
  if (!hayBaseDeDatos || sincronizando) return;

  sincronizando = true;
  fijar({ sincronizando: true });

  try {
    const { pendientes, error } = await vaciarCola();
    fijar({ pendientes, error });
    // Solo vale la pena releer si quedó todo enviado; si no, la base todavía
    // no tiene los cambios y releer pisaría lo que el caficultor ve.
    if (pendientes === 0 && !error) await recargar();
  } finally {
    sincronizando = false;
    fijar({ sincronizando: false });
  }
}

export async function salir(): Promise<void> {
  if (hayBaseDeDatos) {
    await supabase().auth.signOut();
    limpiarLocal();
  } else {
    escribirSimulado(null);
  }
  fijar({ caficultor: null, lotes: [], pendientes: 0, error: null, listo: true });
}

/* -------------------------------------------------------------------------
   Arranque

   Se ejecuta una sola vez al importar el módulo en el navegador. En el modo
   conectado abre con lo que haya en caché —para que la app sirva sin señal— y
   pide a la base lo actualizado por detrás.
   ------------------------------------------------------------------------- */

if (typeof window !== "undefined") {
  if (hayBaseDeDatos) {
    const cache = leerCache();
    actual = {
      ...VACIO,
      caficultor: cache?.caficultor ?? null,
      lotes: cache?.lotes ?? [],
      pendientes: leerCola().length,
      listo: Boolean(cache),
    };
    void sincronizar().then(recargar);

    // Cuando vuelve la señal se vacía lo que quedó pendiente.
    window.addEventListener("online", () => void sincronizar());
  } else {
    const guardado = leerSimulado();
    actual = {
      ...VACIO,
      caficultor: guardado?.caficultor ?? null,
      lotes: guardado?.lotes ?? [],
      listo: true,
    };
  }
}

/* -------------------------------------------------------------------------
   Escritura — misma firma en los dos modos

   El cambio se aplica en pantalla de inmediato y después se manda. En el modo
   simulado "mandarlo" es guardarlo en este navegador; en el conectado es
   encolarlo para la base.
   ------------------------------------------------------------------------- */

function persistirLocal(): void {
  if (!actual.caficultor) return;
  const datos = { caficultor: actual.caficultor, lotes: actual.lotes };
  if (hayBaseDeDatos) escribirCache(datos);
  else escribirSimulado(datos);
}

export function guardarPerfil(parche: Partial<Caficultor>): void {
  if (!actual.caficultor) return;

  fijar({ caficultor: { ...actual.caficultor, ...parche } });
  persistirLocal();
  registrar({ tipo: "perfil", caficultorId: actual.caficultor.id, parche });
}

export function guardarLote(loteId: string, parche: Partial<Lote>): void {
  fijar({
    lotes: actual.lotes.map((l) => (l.id === loteId ? { ...l, ...parche } : l)),
  });
  persistirLocal();
  registrar({ tipo: "lote", loteId, parche });
}

export function crearLote(lote: Lote): void {
  fijar({ lotes: [...actual.lotes, lote] });
  persistirLocal();
  registrar({ tipo: "crear", lote });
}

export function eliminarLote(loteId: string): void {
  fijar({ lotes: actual.lotes.filter((l) => l.id !== loteId) });
  persistirLocal();
  registrar({ tipo: "eliminar", loteId });
}

/**
 * Vuelve a lo que dice la fuente, botando lo que se cambió en este dispositivo.
 *
 * En el modo conectado relee la base; en el simulado devuelve el panel a los
 * datos de `datos.ts`.
 */
export async function descartarCambios(): Promise<void> {
  if (hayBaseDeDatos) {
    await recargar();
    return;
  }
  if (actual.caficultor) ingresarSimulado(actual.caficultor.id);
}

/* -------------------------------------------------------------------------
   Utilidades
   ------------------------------------------------------------------------- */

export function loteDelPanel(
  estado: EstadoPanel,
  loteId: string,
): Lote | undefined {
  return estado.lotes.find((l) => l.id === loteId);
}

/** Siguiente id disponible para un lote nuevo, con el formato de `datos.ts` */
export function idDeLoteNuevo(estado: EstadoPanel): string {
  if (hayBaseDeDatos) {
    // Con base de datos los ids tienen que ser únicos entre todos los
    // caficultores, y este dispositivo solo conoce los suyos.
    return `lt-${crypto.randomUUID().slice(0, 8)}`;
  }
  const usados = estado.lotes.map((l) => l.id);
  let n = usados.length + 1;
  while (usados.includes(`lt-${String(n).padStart(2, "0")}`)) n++;
  return `lt-${String(n).padStart(2, "0")}`;
}

/** "Pink Bourbon Lavado" → "pink-bourbon-lavado" */
export function comoSlug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Si el lote tiene página pública a la cual enlazar.
 *
 * Conectado, la tiene en cuanto está publicado: la tienda lee de la misma base.
 * Simulado, solo la tienen los lotes que ya venían en `datos.ts` — los que el
 * caficultor registre viven en este navegador y el servidor no los conoce.
 */
export function tienePaginaPublica(lote: Lote): boolean {
  if (hayBaseDeDatos) return estaPublicado(lote);
  return lotesDeCaficultor(lote.caficultorId).some((l) => l.id === lote.id);
}

/**
 * Ruta del editor de un lote.
 *
 * El id viaja en la consulta y no en el segmento de la ruta porque el panel se
 * exporta como sitio estático para el APK, y un lote que el caficultor registre
 * desde el teléfono no existe al momento de compilar. Vive aquí para que la
 * forma de la URL se decida en un solo lugar.
 */
export function rutaLote(loteId: string): string {
  return `/panel/cafes/editar?id=${encodeURIComponent(loteId)}`;
}
