/**
 * Esquema de la base de datos de CAFETEANDO.
 *
 * Es la traducción directa de `lib/tipos.ts`, que ya era —por diseño— la forma
 * definitiva de las tablas (ARQUITECTURA-TECNICA.md, sección 5). Nada nuevo se
 * inventa aquí: si un campo cambia, cambia primero en `tipos.ts`.
 *
 * Una sola base de datos sirve a los dos frentes: el sitio web la lee desde el
 * servidor y la aplicación del caficultor la lee y la escribe desde el
 * teléfono. Por eso las reglas de quién ve qué no pueden vivir en el código de
 * las vistas — viven en las políticas RLS de `migraciones/0001_politicas.sql`.
 */

import {
  boolean,
  date,
  doublePrecision,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------
   Enumeraciones — los mismos literales de `tipos.ts`
   ------------------------------------------------------------------------- */

export const modalidadDespacho = pgEnum("modalidad_despacho", [
  "gestion",
  "punto_entrega",
  "propio",
]);

export const nivelCatalogo = pgEnum("nivel_catalogo", ["origen", "reserva"]);

export const estadoLote = pgEnum("estado_lote", [
  "borrador",
  "en_revision",
  "verificado",
  "preventa_abierta",
  "preventa_cerrada",
  "tostado",
  "despachado",
]);

export const tipoMolienda = pgEnum("tipo_molienda", ["grano", "molido"]);

export const fuenteCarta = pgEnum("fuente_carta", [
  "q_grader",
  "laboratorio_cooperativa",
  "almacafe",
  "aliado_plataforma",
]);

/* -------------------------------------------------------------------------
   Caficultores
   ------------------------------------------------------------------------- */

export const caficultores = pgTable(
  "caficultores",
  {
    id: text("id").primaryKey(),
    /** Cuenta de Supabase Auth dueña de esta ficha. Null mientras el equipo
     *  arma el perfil durante la vinculación y el productor aún no entra. */
    usuarioId: uuid("usuario_id").unique(),

    slug: text("slug").notNull().unique(),
    nombre: text("nombre").notNull(),
    finca: text("finca").notNull(),
    vereda: text("vereda").notNull(),
    municipio: text("municipio").notNull(),
    departamento: text("departamento").notNull(),
    altitudMsnm: integer("altitud_msnm").notNull().default(0),
    hectareas: doublePrecision("hectareas").notNull().default(0),
    lema: text("lema").notNull().default(""),
    /** Párrafos. El sitio pide al menos dos con contenido real. */
    historia: text("historia").array().notNull().default([]),
    variedades: text("variedades").array().notNull().default([]),
    modalidadDespacho: modalidadDespacho("modalidad_despacho")
      .notNull()
      .default("gestion"),
    /** Los primeros 20 vinculados conservan tarifa y comisión fundador */
    esFundador: boolean("es_fundador").notNull().default(false),
    vinculadoDesde: timestamp("vinculado_desde", { withTimezone: true })
      .notNull()
      .defaultNow(),
    iniciales: text("iniciales").notNull().default(""),

    creadoEn: timestamp("creado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("caficultores_usuario_idx").on(t.usuarioId)],
);

/* -------------------------------------------------------------------------
   Lotes

   La carta de cata es uno a uno con el lote, así que va en columnas con
   prefijo `carta_` y no en su propia tabla: no hay consulta que pida una carta
   sin su lote, y separarlas solo agregaría un join a todas las páginas.
   ------------------------------------------------------------------------- */

export const lotes = pgTable(
  "lotes",
  {
    id: text("id").primaryKey(),
    caficultorId: text("caficultor_id")
      .notNull()
      .references(() => caficultores.id, { onDelete: "cascade" }),

    slug: text("slug").notNull().unique(),
    nombre: text("nombre").notNull().default(""),
    descripcion: text("descripcion").notNull().default(""),
    variedad: text("variedad").notNull().default(""),
    proceso: text("proceso").notNull().default(""),
    altitudMsnm: integer("altitud_msnm").notNull().default(0),
    perfilTostion: text("perfil_tostion").notNull().default(""),

    /** Se deriva del puntaje; nunca se escoge a mano. Ver `negocio.ts`. */
    nivel: nivelCatalogo("nivel").notNull().default("origen"),
    estado: estadoLote("estado").notNull().default("borrador"),

    /** Fecha comprometida con el comprador al abrir la preventa */
    fechaTuesteProgramada: date("fecha_tueste_programada"),
    /** La escribe el servidor al declarar el tueste. De aquí sale la frescura. */
    fechaTuesteDeclarada: date("fecha_tueste_declarada"),

    cupoBolsas: integer("cupo_bolsas").notNull().default(0),
    cupoVendido: integer("cupo_vendido").notNull().default(0),

    metodosSugeridos: text("metodos_sugeridos").array().notNull().default([]),

    /* --- Carta de cata --- */
    cartaPuntaje: numeric("carta_puntaje", { precision: 4, scale: 2 })
      .notNull()
      .default("0"),
    cartaFuente: fuenteCarta("carta_fuente").notNull().default("q_grader"),
    cartaEntidad: text("carta_entidad").notNull().default(""),
    cartaFecha: date("carta_fecha"),
    /** Sin esto el lote no se publica. Lo escribe el equipo, no el productor. */
    cartaVerificadoPor: text("carta_verificado_por"),
    cartaVerificadoEn: timestamp("carta_verificado_en", { withTimezone: true }),
    cartaNotas: text("carta_notas").array().notNull().default([]),
    cartaFragancia: numeric("carta_fragancia", { precision: 4, scale: 2 })
      .notNull()
      .default("0"),
    cartaSabor: numeric("carta_sabor", { precision: 4, scale: 2 })
      .notNull()
      .default("0"),
    cartaAcidez: numeric("carta_acidez", { precision: 4, scale: 2 })
      .notNull()
      .default("0"),
    cartaCuerpo: numeric("carta_cuerpo", { precision: 4, scale: 2 })
      .notNull()
      .default("0"),
    cartaBalance: numeric("carta_balance", { precision: 4, scale: 2 })
      .notNull()
      .default("0"),

    creadoEn: timestamp("creado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("lotes_caficultor_idx").on(t.caficultorId),
    index("lotes_estado_idx").on(t.estado),
    index("lotes_tueste_idx").on(t.fechaTuesteProgramada),
  ],
);

/* -------------------------------------------------------------------------
   Presentaciones — uno a muchos con el lote
   ------------------------------------------------------------------------- */

export const presentaciones = pgTable(
  "presentaciones",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    loteId: text("lote_id")
      .notNull()
      .references(() => lotes.id, { onDelete: "cascade" }),
    tipo: tipoMolienda("tipo").notNull().default("grano"),
    gramos: integer("gramos").notNull().default(0),
    /** Pesos colombianos, sin decimales */
    precio: integer("precio").notNull().default(0),
    /** Para conservar el orden en que el caficultor las listó */
    orden: integer("orden").notNull().default(0),
  },
  (t) => [index("presentaciones_lote_idx").on(t.loteId)],
);
