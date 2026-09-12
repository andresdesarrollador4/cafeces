/**
 * Traducción entre las filas de Postgres y los tipos de `lib/tipos.ts`.
 *
 * Las vistas nunca ven una fila de la base: ven un `Caficultor` o un `Lote`,
 * exactamente los mismos que servía `datos.ts` en la Fase 0. Ese es el punto
 * completo de que `tipos.ts` fuera desde el principio la forma definitiva de
 * las tablas — al enchufar la base, las pantallas no cambiaron.
 *
 * Dos cuidados que no son obvios:
 *
 * 1. **Fechas.** Postgres devuelve `date` como "2026-09-20". Pasar eso por
 *    `new Date()` lo interpreta como medianoche UTC, que en Colombia (UTC-5)
 *    es el día anterior a las 7 p. m. — y el calendario de tostión mostraría
 *    todo corrido un día. Se convierte con `desdeValorFecha`, que arma la
 *    fecha al mediodía local, igual que el resto del modelo.
 *
 * 2. **Numéricos.** Las columnas `numeric` llegan como cadena para no perder
 *    precisión. El puntaje SCA y los atributos de la carta se convierten a
 *    número aquí y en ningún otro lado.
 */

import type {
  Caficultor,
  CartaDeCata,
  EstadoLote,
  FuenteCarta,
  Lote,
  ModalidadDespacho,
  NivelCatalogo,
  Presentacion,
  TipoMolienda,
} from "../tipos";
import { desdeValorFecha, valorFecha } from "../formato";

/* -------------------------------------------------------------------------
   Forma de las filas tal como las entrega Supabase
   ------------------------------------------------------------------------- */

export interface FilaCaficultor {
  id: string;
  usuario_id: string | null;
  slug: string;
  nombre: string;
  finca: string;
  vereda: string;
  municipio: string;
  departamento: string;
  altitud_msnm: number;
  hectareas: number;
  lema: string;
  historia: string[];
  variedades: string[];
  modalidad_despacho: ModalidadDespacho;
  es_fundador: boolean;
  vinculado_desde: string;
  iniciales: string;
}

export interface FilaPresentacion {
  id: string;
  lote_id: string;
  tipo: TipoMolienda;
  gramos: number;
  precio: number;
  orden: number;
}

export interface FilaLote {
  id: string;
  caficultor_id: string;
  slug: string;
  nombre: string;
  descripcion: string;
  variedad: string;
  proceso: string;
  altitud_msnm: number;
  perfil_tostion: string;
  nivel: NivelCatalogo;
  estado: EstadoLote;
  fecha_tueste_programada: string | null;
  fecha_tueste_declarada: string | null;
  cupo_bolsas: number;
  cupo_vendido: number;
  metodos_sugeridos: string[];
  carta_puntaje: string | number;
  carta_fuente: FuenteCarta;
  carta_entidad: string;
  carta_fecha: string | null;
  carta_verificado_por: string | null;
  carta_verificado_en: string | null;
  carta_notas: string[];
  carta_fragancia: string | number;
  carta_sabor: string | number;
  carta_acidez: string | number;
  carta_cuerpo: string | number;
  carta_balance: string | number;
  /** Llega por el join cuando la consulta las pide */
  presentaciones?: FilaPresentacion[];
}

/* -------------------------------------------------------------------------
   Fila → modelo
   ------------------------------------------------------------------------- */

/** `numeric` de Postgres llega como cadena para no perder precisión */
function num(valor: string | number | null): number {
  if (valor === null) return 0;
  const n = typeof valor === "number" ? valor : Number.parseFloat(valor);
  return Number.isFinite(n) ? n : 0;
}

/** "2026-09-20" → ISO al mediodía local. Cadena vacía si no hay fecha. */
function fecha(valor: string | null): string {
  return valor ? desdeValorFecha(valor.slice(0, 10)) : "";
}

export function aCaficultor(fila: FilaCaficultor): Caficultor {
  return {
    id: fila.id,
    slug: fila.slug,
    nombre: fila.nombre,
    finca: fila.finca,
    vereda: fila.vereda,
    municipio: fila.municipio,
    departamento: fila.departamento,
    altitudMsnm: fila.altitud_msnm,
    hectareas: fila.hectareas,
    lema: fila.lema,
    historia: fila.historia ?? [],
    variedades: fila.variedades ?? [],
    modalidadDespacho: fila.modalidad_despacho,
    esFundador: fila.es_fundador,
    vinculadoDesde: fila.vinculado_desde,
    iniciales: fila.iniciales,
  };
}

export function aPresentacion(fila: FilaPresentacion): Presentacion {
  return { tipo: fila.tipo, gramos: fila.gramos, precio: fila.precio };
}

export function aLote(fila: FilaLote): Lote {
  const carta: CartaDeCata = {
    puntaje: num(fila.carta_puntaje),
    fuente: fila.carta_fuente,
    entidad: fila.carta_entidad,
    fecha: fecha(fila.carta_fecha),
    verificadoPor: fila.carta_verificado_por,
    verificadoEn: fila.carta_verificado_en,
    notas: fila.carta_notas ?? [],
    fragancia: num(fila.carta_fragancia),
    sabor: num(fila.carta_sabor),
    acidez: num(fila.carta_acidez),
    cuerpo: num(fila.carta_cuerpo),
    balance: num(fila.carta_balance),
  };

  return {
    id: fila.id,
    slug: fila.slug,
    caficultorId: fila.caficultor_id,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    variedad: fila.variedad,
    proceso: fila.proceso,
    altitudMsnm: fila.altitud_msnm,
    perfilTostion: fila.perfil_tostion,
    nivel: fila.nivel,
    estado: fila.estado,
    fechaTuesteProgramada: fecha(fila.fecha_tueste_programada),
    fechaTuesteDeclarada: fila.fecha_tueste_declarada
      ? fecha(fila.fecha_tueste_declarada)
      : null,
    cupoBolsas: fila.cupo_bolsas,
    cupoVendido: fila.cupo_vendido,
    presentaciones: [...(fila.presentaciones ?? [])]
      .sort((a, b) => a.orden - b.orden)
      .map(aPresentacion),
    carta,
    metodosSugeridos: fila.metodos_sugeridos ?? [],
  };
}

/* -------------------------------------------------------------------------
   Modelo → fila, para escribir desde el panel

   No se escriben `nivel`, `carta_verificado_*` ni `fecha_tueste_declarada`:
   de esos tres se encarga la base con sus disparadores, porque son justamente
   los que no pueden depender de lo que diga un teléfono. Ver
   `migraciones/0001_politicas.sql`.
   ------------------------------------------------------------------------- */

/** Columnas que la base calcula sola y el cliente no debe mandar */
type SoloDeLaBase =
  | "nivel"
  | "carta_verificado_por"
  | "carta_verificado_en"
  | "fecha_tueste_declarada";

export type EscrituraLote = Partial<Omit<FilaLote, SoloDeLaBase | "presentaciones">>;

/** Traduce un parche de `Lote` a columnas. Omite lo que el parche no toca. */
export function aFilaLote(parche: Partial<Lote>): EscrituraLote {
  const fila: EscrituraLote = {};

  if (parche.slug !== undefined) fila.slug = parche.slug;
  if (parche.nombre !== undefined) fila.nombre = parche.nombre;
  if (parche.descripcion !== undefined) fila.descripcion = parche.descripcion;
  if (parche.variedad !== undefined) fila.variedad = parche.variedad;
  if (parche.proceso !== undefined) fila.proceso = parche.proceso;
  if (parche.altitudMsnm !== undefined) fila.altitud_msnm = parche.altitudMsnm;
  if (parche.perfilTostion !== undefined) {
    fila.perfil_tostion = parche.perfilTostion;
  }
  if (parche.estado !== undefined) fila.estado = parche.estado;
  if (parche.cupoBolsas !== undefined) fila.cupo_bolsas = parche.cupoBolsas;
  if (parche.metodosSugeridos !== undefined) {
    fila.metodos_sugeridos = parche.metodosSugeridos;
  }
  if (parche.fechaTuesteProgramada !== undefined) {
    fila.fecha_tueste_programada = parche.fechaTuesteProgramada
      ? valorFecha(parche.fechaTuesteProgramada)
      : null;
  }

  const c = parche.carta;
  if (c) {
    if (c.puntaje !== undefined) fila.carta_puntaje = c.puntaje;
    if (c.fuente !== undefined) fila.carta_fuente = c.fuente;
    if (c.entidad !== undefined) fila.carta_entidad = c.entidad;
    if (c.fecha !== undefined) {
      fila.carta_fecha = c.fecha ? valorFecha(c.fecha) : null;
    }
    if (c.notas !== undefined) fila.carta_notas = c.notas;
    if (c.fragancia !== undefined) fila.carta_fragancia = c.fragancia;
    if (c.sabor !== undefined) fila.carta_sabor = c.sabor;
    if (c.acidez !== undefined) fila.carta_acidez = c.acidez;
    if (c.cuerpo !== undefined) fila.carta_cuerpo = c.cuerpo;
    if (c.balance !== undefined) fila.carta_balance = c.balance;
  }

  return fila;
}

export function aFilaCaficultor(
  parche: Partial<Caficultor>,
): Partial<FilaCaficultor> {
  const fila: Partial<FilaCaficultor> = {};

  if (parche.nombre !== undefined) fila.nombre = parche.nombre;
  if (parche.finca !== undefined) fila.finca = parche.finca;
  if (parche.vereda !== undefined) fila.vereda = parche.vereda;
  if (parche.municipio !== undefined) fila.municipio = parche.municipio;
  if (parche.departamento !== undefined) fila.departamento = parche.departamento;
  if (parche.altitudMsnm !== undefined) fila.altitud_msnm = parche.altitudMsnm;
  if (parche.hectareas !== undefined) fila.hectareas = parche.hectareas;
  if (parche.lema !== undefined) fila.lema = parche.lema;
  if (parche.historia !== undefined) fila.historia = parche.historia;
  if (parche.variedades !== undefined) fila.variedades = parche.variedades;
  if (parche.modalidadDespacho !== undefined) {
    fila.modalidad_despacho = parche.modalidadDespacho;
  }
  if (parche.iniciales !== undefined) fila.iniciales = parche.iniciales;

  return fila;
}

/** Columnas que la consulta debe pedir para poder armar un `Lote` completo */
export const COLUMNAS_LOTE = "*, presentaciones(*)";
