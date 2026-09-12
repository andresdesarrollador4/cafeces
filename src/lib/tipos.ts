/**
 * Modelo de datos de CAFETEANDO.
 *
 * Estos tipos son la forma definitiva que tendrán las tablas del backend.
 * En la Fase 0 los alimenta `datos.ts` con información simulada; en la Fase 1
 * los alimentará PostgreSQL sin que las vistas tengan que cambiar.
 *
 * Referencia: ARQUITECTURA-TECNICA.md, sección 5.
 */

/** Modalidad de despacho — MODELO-DE-NEGOCIO.md, sección 6.5 */
export type ModalidadDespacho = "gestion" | "punto_entrega" | "propio";

/** Nivel de catálogo — MODELO-DE-NEGOCIO.md, sección 6.7 */
export type NivelCatalogo = "origen" | "reserva";

/** Ciclo de vida de un lote — ARQUITECTURA-TECNICA.md, sección 5 */
export type EstadoLote =
  | "borrador"
  /** Enviado por el caficultor, esperando la verificación de la plataforma */
  | "en_revision"
  | "verificado"
  | "preventa_abierta"
  | "preventa_cerrada"
  | "tostado"
  | "despachado";

export type TipoMolienda = "grano" | "molido";

/** Fuente aceptada para la carta de cata — MODELO-DE-NEGOCIO.md, sección 6.7 */
export type FuenteCarta =
  | "q_grader"
  | "laboratorio_cooperativa"
  | "almacafe"
  | "aliado_plataforma";

export interface Caficultor {
  id: string;
  slug: string;
  nombre: string;
  finca: string;
  vereda: string;
  municipio: string;
  departamento: string;
  altitudMsnm: number;
  hectareas: number;
  /** Titular corto para tarjetas y encabezados */
  lema: string;
  /** Historia larga, en párrafos. Es la mitad de la propuesta de valor */
  historia: string[];
  /** Variedades sembradas en la finca */
  variedades: string[];
  modalidadDespacho: ModalidadDespacho;
  /** Los primeros 20 vinculados conservan tarifa y comisión fundador */
  esFundador: boolean;
  vinculadoDesde: string;
  /** Iniciales para el marcador de agua mientras no hay fotografía */
  iniciales: string;
}

export interface Presentacion {
  tipo: TipoMolienda;
  gramos: number;
  precio: number;
}

export interface CartaDeCata {
  puntaje: number;
  fuente: FuenteCarta;
  entidad: string;
  fecha: string;
  /** Sin este campo el lote no puede publicarse — regla 1 de la sección 5 */
  verificadoPor: string | null;
  verificadoEn: string | null;
  notas: string[];
  fragancia: number;
  sabor: number;
  acidez: number;
  cuerpo: number;
  balance: number;
}

export interface Lote {
  id: string;
  slug: string;
  caficultorId: string;
  nombre: string;
  descripcion: string;
  variedad: string;
  proceso: string;
  altitudMsnm: number;
  perfilTostion: string;
  nivel: NivelCatalogo;
  estado: EstadoLote;
  /** Fecha comprometida por el caficultor al abrir la preventa */
  fechaTuesteProgramada: string;
  /** Declarada desde el sistema al ejecutar el tueste. Null si aún no tuesta */
  fechaTuesteDeclarada: string | null;
  cupoBolsas: number;
  cupoVendido: number;
  presentaciones: Presentacion[];
  carta: CartaDeCata;
  /** Recomendaciones de preparación, para la ficha del producto */
  metodosSugeridos: string[];
}

export interface ItemCarrito {
  loteSlug: string;
  tipo: TipoMolienda;
  gramos: number;
  cantidad: number;
}
