/**
 * Reglas de negocio de CAFETEANDO, en un solo lugar.
 *
 * Todas las cifras salen de MODELO-DE-NEGOCIO.md. Cuando una decisión cambie
 * allá, se cambia aquí y no en las vistas.
 *
 * Regla transversal: la frescura SIEMPRE se calcula, nunca se escribe a mano.
 */

import type {
  Caficultor,
  EstadoLote,
  Lote,
  NivelCatalogo,
  TipoMolienda,
} from "./tipos";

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

/* -------------------------------------------------------------------------
   Publicación — qué tiene que hacer el caficultor para salir en el sitio

   Esta es la otra cara del catálogo: las reglas que deciden si un lote es
   visible para el comprador. Viven aquí, junto al resto del modelo, para que
   el panel del caficultor y el sitio público nunca opinen distinto.
   ------------------------------------------------------------------------- */

/** La condición única de visibilidad. `datos.ts` filtra el catálogo con esta. */
export function estaPublicado(lote: Lote): boolean {
  return (
    lote.carta.verificadoPor !== null &&
    lote.estado !== "borrador" &&
    lote.estado !== "en_revision"
  );
}

/** Quién resuelve un pendiente: el productor o el equipo de la plataforma */
export type Responsable = "caficultor" | "plataforma";

export interface Requisito {
  clave: string;
  titulo: string;
  /** Qué falta, en la voz del caficultor */
  detalle: string;
  cumple: boolean;
  responsable: Responsable;
}

/** Mínimo de párrafos de historia para que el perfil cuente algo */
const PARRAFOS_HISTORIA = 2;

/** Mínimo de notas de cata para armar la línea de sabor de la tarjeta */
const NOTAS_MINIMAS = 3;

export function requisitosDelPerfil(caficultor: Caficultor): Requisito[] {
  const lleno = (v: string) => v.trim().length > 0;

  return [
    {
      clave: "identidad",
      titulo: "Nombre, finca y ubicación",
      detalle: "Su nombre, el de la finca, la vereda y el municipio.",
      cumple:
        lleno(caficultor.nombre) &&
        lleno(caficultor.finca) &&
        lleno(caficultor.vereda) &&
        lleno(caficultor.municipio) &&
        lleno(caficultor.departamento),
      responsable: "caficultor",
    },
    {
      clave: "finca",
      titulo: "Altura y tamaño de la finca",
      detalle: "Metros sobre el nivel del mar y hectáreas sembradas.",
      cumple: caficultor.altitudMsnm > 0 && caficultor.hectareas > 0,
      responsable: "caficultor",
    },
    {
      clave: "lema",
      titulo: "Una frase suya",
      detalle: "La frase que encabeza su tarjeta en el listado de productores.",
      cumple: lleno(caficultor.lema),
      responsable: "caficultor",
    },
    {
      clave: "historia",
      titulo: "Su historia en al menos dos párrafos",
      detalle:
        "Es la mitad de la razón por la que alguien paga más por su café que por uno de supermercado.",
      cumple:
        caficultor.historia.filter((p) => p.trim().length > 80).length >=
        PARRAFOS_HISTORIA,
      responsable: "caficultor",
    },
    {
      clave: "variedades",
      titulo: "Variedades sembradas",
      detalle: "Al menos una variedad de las que tiene en la finca.",
      cumple: caficultor.variedades.length > 0,
      responsable: "caficultor",
    },
    {
      clave: "fotografia",
      titulo: "Fotografía de la finca",
      detalle:
        "La toma el equipo durante la vinculación. Mientras tanto el sitio usa un marcador gráfico.",
      cumple: false,
      responsable: "plataforma",
    },
  ];
}

export function requisitosDelLote(lote: Lote): Requisito[] {
  return [
    {
      clave: "nombre",
      titulo: "Nombre y descripción del lote",
      detalle:
        "Cómo se llama el café y cómo lo benefició. Mínimo un par de frases.",
      cumple:
        lote.nombre.trim().length > 0 && lote.descripcion.trim().length >= 80,
      responsable: "caficultor",
    },
    {
      clave: "origen",
      titulo: "Variedad, proceso y altura",
      detalle: "Los tres datos que el comprador compara entre cafés.",
      cumple:
        lote.variedad.trim().length > 0 &&
        lote.proceso.trim().length > 0 &&
        lote.altitudMsnm > 0,
      responsable: "caficultor",
    },
    {
      clave: "carta",
      titulo: "Carta de cata de 80 puntos o más",
      detalle:
        "Con laboratorio o catador identificado. Debajo del puntaje mínimo el lote no entra al catálogo.",
      cumple:
        lote.carta.puntaje >= PUNTAJE_MINIMO &&
        lote.carta.entidad.trim().length > 0,
      responsable: "caficultor",
    },
    {
      clave: "notas",
      titulo: "Al menos tres notas de cata",
      detalle: "Son la línea de sabor que aparece en la tarjeta del catálogo.",
      cumple: lote.carta.notas.length >= NOTAS_MINIMAS,
      responsable: "caficultor",
    },
    {
      clave: "presentaciones",
      titulo: "Presentaciones y precios",
      detalle: "Al menos una presentación con su precio en pesos.",
      cumple: lote.presentaciones.some((p) => p.precio > 0),
      responsable: "caficultor",
    },
    {
      clave: "preventa",
      titulo: "Cupo y fecha de tueste",
      detalle:
        "Cuántas bolsas se compromete a tostar y qué día enciende el tostador. De ahí sale toda la promesa de frescura.",
      cumple: lote.cupoBolsas > 0 && lote.fechaTuesteProgramada.length > 0,
      responsable: "caficultor",
    },
    {
      clave: "verificacion",
      titulo: "Verificación de la carta",
      detalle:
        "El equipo de CAFETEANDO contrasta la carta contra el laboratorio que la firmó. Sin esto el lote no se publica.",
      cumple: lote.carta.verificadoPor !== null,
      responsable: "plataforma",
    },
  ];
}

export function pendientes(requisitos: Requisito[]): Requisito[] {
  return requisitos.filter((r) => !r.cumple);
}

/** Lo que le falta al caficultor, sin contar lo que resuelve la plataforma */
export function pendientesDelCaficultor(requisitos: Requisito[]): Requisito[] {
  return requisitos.filter((r) => !r.cumple && r.responsable === "caficultor");
}

/* -------------------------------------------------------------------------
   Ciclo de vida del lote — el camino del borrador a la tienda
   ------------------------------------------------------------------------- */

export function nombreEstado(estado: EstadoLote): string {
  const nombres: Record<EstadoLote, string> = {
    borrador: "Borrador",
    en_revision: "En revisión",
    verificado: "Verificado",
    preventa_abierta: "Preventa abierta",
    preventa_cerrada: "Preventa cerrada",
    tostado: "Tostado",
    despachado: "Despachado",
  };
  return nombres[estado];
}

export interface Transicion {
  /** Estado al que pasa el lote */
  destino: EstadoLote;
  accion: string;
  descripcion: string;
  responsable: Responsable;
  habilitada: boolean;
  /** Por qué todavía no se puede */
  motivo?: string;
}

/** Los pasos disponibles desde el estado actual del lote. */
export function transicionesDeLote(lote: Lote, hoy = new Date()): Transicion[] {
  const faltan = pendientesDelCaficultor(requisitosDelLote(lote));
  const dias = diasHasta(lote.fechaTuesteProgramada, hoy);

  const declararTueste: Transicion = {
    destino: "tostado",
    accion: "Declarar el tueste",
    descripcion:
      "Registra el día real en que tostó. Desde ahí corre el contador de frescura que ve el comprador.",
    responsable: "caficultor",
    habilitada: true,
  };

  switch (lote.estado) {
    case "borrador":
      return [
        {
          destino: "en_revision",
          accion: "Enviar a verificación",
          descripcion:
            "El equipo revisa la carta de cata contra el laboratorio que la firmó.",
          responsable: "caficultor",
          habilitada: faltan.length === 0,
          motivo:
            faltan.length === 0
              ? undefined
              : "Complete primero los datos del lote que están pendientes.",
        },
      ];

    case "en_revision":
      return [
        {
          destino: "verificado",
          accion: "Verificar la carta",
          descripcion:
            "Lo hace el equipo de CAFETEANDO. Al aprobar, el lote queda listo para abrir preventa.",
          responsable: "plataforma",
          habilitada: true,
        },
      ];

    case "verificado":
      return [
        {
          destino: "preventa_abierta",
          accion: "Abrir la preventa",
          descripcion:
            "El café sale al catálogo y empieza a recibir pedidos contra la fecha de tueste.",
          responsable: "caficultor",
          habilitada: lote.cupoBolsas > 0 && dias > 0,
          motivo:
            lote.cupoBolsas <= 0
              ? "Defina cuántas bolsas se compromete a tostar."
              : dias > 0
                ? undefined
                : "Programe una fecha de tueste futura antes de abrir la preventa.",
        },
      ];

    case "preventa_abierta":
      return [
        {
          destino: "preventa_cerrada",
          accion: "Cerrar la preventa",
          descripcion:
            "Deja de recibir pedidos para este tueste. También se cierra sola al agotarse el cupo.",
          responsable: "caficultor",
          habilitada: true,
        },
        {
          ...declararTueste,
          habilitada: dias <= 0,
          motivo:
            dias <= 0
              ? undefined
              : "Todavía no llega la fecha comprometida con los compradores.",
        },
      ];

    case "preventa_cerrada":
      return [declararTueste];

    case "tostado":
      return [
        {
          destino: "despachado",
          accion: "Marcar como despachado",
          descripcion:
            "El lote salió para la transportadora o para el punto de entrega.",
          responsable: "caficultor",
          habilitada: true,
        },
      ];

    case "despachado":
      return [];
  }
}
