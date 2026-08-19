/**
 * Datos simulados de la Fase 0.
 *
 * No hay backend todavía. Este archivo es la única fuente de información del
 * sitio y respeta exactamente los tipos de `tipos.ts`, de modo que al conectar
 * PostgreSQL en la Fase 1 solo cambian estas funciones, no las vistas.
 *
 * Las fechas se calculan como desplazamientos desde hoy para que la demo
 * muestre siempre una mezcla realista de preventas abiertas, cafés recién
 * tostados y lotes cerca del límite de su ventana de frescura.
 */

import type { Caficultor, Lote } from "./tipos";

function enDias(dias: number): string {
  const f = new Date();
  f.setHours(12, 0, 0, 0);
  f.setDate(f.getDate() + dias);
  return f.toISOString();
}

/* -------------------------------------------------------------------------
   Caficultores
   ------------------------------------------------------------------------- */

export const caficultores: Caficultor[] = [
  {
    id: "cf-01",
    slug: "elena-restrepo",
    nombre: "Elena Restrepo",
    finca: "Finca La Esperanza",
    vereda: "Vereda El Roble",
    municipio: "Salento",
    departamento: "Quindío",
    altitudMsnm: 1850,
    hectareas: 3.2,
    lema: "Tercera generación sembrando en la misma ladera",
    historia: [
      "Mi abuelo compró esta tierra en 1954 con lo que le quedó de una cosecha buena. Sembró caturra porque era lo que había, y desde entonces en La Esperanza no se ha dejado de recoger café ni un solo año.",
      "Yo me fui a estudiar a Armenia pensando que no volvía. Volví en 2016, cuando mi papá ya no podía con el beneficiadero solo. Lo que encontré fue un café bueno que se estaba vendiendo como café corriente, revuelto con el de toda la vereda.",
      "Lo primero que hice fue separar los lotes por altura. Lo segundo, aprender a catar. La diferencia entre lo que se pagaba antes y lo que se paga ahora por el mismo grano es la razón por la que sigo aquí.",
    ],
    variedades: ["Caturra", "Castillo", "Pink Bourbon"],
    modalidadDespacho: "gestion",
    esFundador: true,
    vinculadoDesde: enDias(-140),
    iniciales: "LE",
  },
  {
    id: "cf-02",
    slug: "hernan-ocampo",
    nombre: "Hernán Ocampo",
    finca: "Finca El Mirador",
    vereda: "Vereda Alto Bonito",
    municipio: "Chinchiná",
    departamento: "Caldas",
    altitudMsnm: 1720,
    hectareas: 2.5,
    lema: "El que madruga encuentra la cereza en su punto",
    historia: [
      "Llevo cuarenta y un años recogiendo café. Empecé de doce años en la finca de un tío, en esta misma vereda, y nunca he hecho otra cosa.",
      "El Mirador es pequeña, dos hectáreas y media, pero es toda mía. La compré en 1998 pagando cuotas con lo de cada cosecha. Ahí crie a mis tres hijos.",
      "Hace cuatro años un ingeniero de la cooperativa me dijo que mi café daba ochenta y seis puntos. Yo no sabía qué era eso. Ahora sí sé, y sé también que ese café se lo estaban llevando al mismo precio del que da setenta y ocho.",
    ],
    variedades: ["Castillo", "Bourbon Rosado"],
    modalidadDespacho: "punto_entrega",
    esFundador: true,
    vinculadoDesde: enDias(-125),
    iniciales: "EM",
  },
  {
    id: "cf-03",
    slug: "marina-quiceno",
    nombre: "Marina Quiceno",
    finca: "Finca Villa Nohemí",
    vereda: "Vereda La Florida",
    municipio: "Santa Rosa de Cabal",
    departamento: "Risaralda",
    altitudMsnm: 1950,
    hectareas: 4.1,
    lema: "Fermentaciones largas, paciencia larga",
    historia: [
      "Villa Nohemí lleva el nombre de mi mamá, que fue quien insistió en que no vendiéramos cuando el precio se cayó en el 2013.",
      "Yo soy tecnóloga en procesamiento de alimentos, y eso cambió la forma en que veo el beneficio. Aquí medimos pH, medimos temperatura, llevamos registro de cada tanque. No es intuición, es control.",
      "Las fermentaciones anaeróbicas de setenta y dos horas fueron un experimento que casi nos cuesta un lote entero el primer año. Hoy son lo que más nos piden.",
    ],
    variedades: ["Castillo", "Geisha", "Tabi"],
    modalidadDespacho: "propio",
    esFundador: true,
    vinculadoDesde: enDias(-98),
    iniciales: "VN",
  },
  {
    id: "cf-04",
    slug: "jairo-betancur",
    nombre: "Jairo Betancur",
    finca: "Finca Buenos Aires",
    vereda: "Vereda Cruces",
    municipio: "Filandia",
    departamento: "Quindío",
    altitudMsnm: 1880,
    hectareas: 1.8,
    lema: "Un lote pequeño, recogido grano por grano",
    historia: [
      "Buenos Aires tiene menos de dos hectáreas. En volumen no le compito a nadie, así que decidí competir en otra cosa.",
      "Recolectamos solo cereza madura, pasada por flotación, y lo que no cumple se separa. De cada carga sale bastante menos de lo que saldría si mezcláramos todo, pero lo que sale vale el doble.",
      "Mi hija maneja el Instagram de la finca. Ella fue la que me convenció de que la gente sí quiere saber quién le siembra el café.",
    ],
    variedades: ["Bourbon Rosado", "Caturra"],
    modalidadDespacho: "gestion",
    esFundador: true,
    vinculadoDesde: enDias(-76),
    iniciales: "BA",
  },
  {
    id: "cf-05",
    slug: "aurora-gutierrez",
    nombre: "Aurora Gutiérrez",
    finca: "Finca La Palma",
    vereda: "Vereda San Juan",
    municipio: "Marsella",
    departamento: "Risaralda",
    altitudMsnm: 1640,
    hectareas: 5.5,
    lema: "Café de sombra, bajo guamos de cincuenta años",
    historia: [
      "La Palma está sembrada bajo sombra desde antes de que la sombra estuviera de moda. Los guamos que hay hoy los sembró mi suegro.",
      "Producimos menos por hectárea que una finca a pleno sol, eso es cierto. Pero la maduración es más lenta y el grano llena distinto. Y la finca tiene pájaros, que ya es bastante decir.",
      "Somos cuatro mujeres trabajando aquí de forma permanente. En cosecha llegamos a quince.",
    ],
    variedades: ["Castillo", "Colombia", "Tabi"],
    modalidadDespacho: "punto_entrega",
    esFundador: true,
    vinculadoDesde: enDias(-54),
    iniciales: "LP",
  },
  {
    id: "cf-06",
    slug: "samuel-arango",
    nombre: "Samuel Arango",
    finca: "Finca El Jardín",
    vereda: "Vereda Los Andes",
    municipio: "Villamaría",
    departamento: "Caldas",
    altitudMsnm: 2010,
    hectareas: 2.9,
    lema: "A dos mil metros el café madura sin afán",
    historia: [
      "El Jardín está a dos mil diez metros. Es de las fincas más altas del municipio y eso tiene una consecuencia directa: la cereza demora casi un mes más en madurar que abajo.",
      "Ese mes de más es todo. El grano queda más denso, con más azúcares, y la acidez tiene otra estructura.",
      "Empecé a tostar en 2021 con una tostadora de un kilo que compré usada. Me demoré dos años en aprender a no quemar el café. Hoy tuesto para toda la vereda.",
    ],
    variedades: ["Geisha", "Pink Bourbon", "Castillo"],
    modalidadDespacho: "gestion",
    esFundador: true,
    vinculadoDesde: enDias(-31),
    iniciales: "EJ",
  },
];

/* -------------------------------------------------------------------------
   Lotes
   ------------------------------------------------------------------------- */

export const lotes: Lote[] = [
  {
    id: "lt-01",
    slug: "la-esperanza-pink-bourbon-lavado",
    caficultorId: "cf-01",
    nombre: "Pink Bourbon Lavado",
    descripcion:
      "El lote más alto de La Esperanza, recogido en dos pases para dejar entrar solo cereza en punto. Fermentación en tanque cerrado por 36 horas y secado lento en marquesina.",
    variedad: "Pink Bourbon",
    proceso: "Lavado, fermentación 36 h",
    altitudMsnm: 1850,
    perfilTostion: "Medio-claro",
    nivel: "reserva",
    estado: "preventa_abierta",
    fechaTuesteProgramada: enDias(6),
    fechaTuesteDeclarada: null,
    cupoBolsas: 60,
    cupoVendido: 41,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 44_000 },
      { tipo: "grano", gramos: 500, precio: 78_000 },
      { tipo: "molido", gramos: 500, precio: 78_000 },
    ],
    carta: {
      puntaje: 86.5,
      fuente: "q_grader",
      entidad: "Andrés Villegas · Q Grader #4821",
      fecha: enDias(-42),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-38),
      notas: ["Panela", "Mandarina", "Jazmín", "Final dulce y limpio"],
      fragancia: 8.5,
      sabor: 8.75,
      acidez: 8.5,
      cuerpo: 8.0,
      balance: 8.5,
    },
    metodosSugeridos: ["V60", "Chemex", "Prensa francesa"],
  },
  {
    id: "lt-02",
    slug: "el-mirador-castillo-honey",
    caficultorId: "cf-02",
    nombre: "Castillo Honey Amarillo",
    descripcion:
      "Despulpado sin agua y secado con todo el mucílago sobre el grano. Catorce días en marquesina, moviéndolo cada tres horas mientras hay sol.",
    variedad: "Castillo",
    proceso: "Honey amarillo",
    altitudMsnm: 1720,
    perfilTostion: "Medio",
    nivel: "reserva",
    estado: "preventa_abierta",
    fechaTuesteProgramada: enDias(3),
    fechaTuesteDeclarada: null,
    cupoBolsas: 45,
    cupoVendido: 38,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 41_000 },
      { tipo: "grano", gramos: 500, precio: 72_000 },
      { tipo: "molido", gramos: 500, precio: 72_000 },
    ],
    carta: {
      puntaje: 85.25,
      fuente: "laboratorio_cooperativa",
      entidad: "Laboratorio de Calidad · Cooperativa de Caficultores de Caldas",
      fecha: enDias(-60),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-55),
      notas: ["Caramelo", "Durazno", "Nuez", "Cuerpo sedoso"],
      fragancia: 8.25,
      sabor: 8.5,
      acidez: 8.0,
      cuerpo: 8.5,
      balance: 8.25,
    },
    metodosSugeridos: ["Prensa francesa", "Moka", "Goteo"],
  },
  {
    id: "lt-03",
    slug: "villa-nohemi-geisha-anaerobico",
    caficultorId: "cf-03",
    nombre: "Geisha Anaeróbico 72 h",
    descripcion:
      "Lote pequeño de geisha en fermentación anaeróbica controlada por 72 horas, con registro de pH cada seis horas. Es el café más exigente que sale de Villa Nohemí.",
    variedad: "Geisha",
    proceso: "Anaeróbico 72 h",
    altitudMsnm: 1950,
    perfilTostion: "Claro",
    nivel: "reserva",
    estado: "preventa_abierta",
    fechaTuesteProgramada: enDias(9),
    fechaTuesteDeclarada: null,
    cupoBolsas: 30,
    cupoVendido: 12,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 62_000 },
      { tipo: "grano", gramos: 500, precio: 112_000 },
      { tipo: "molido", gramos: 500, precio: 112_000 },
    ],
    carta: {
      puntaje: 88.0,
      fuente: "q_grader",
      entidad: "Carolina Mejía · Q Grader #5107",
      fecha: enDias(-30),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-27),
      notas: ["Bergamota", "Lichi", "Té negro", "Acidez cítrica brillante"],
      fragancia: 9.0,
      sabor: 9.0,
      acidez: 8.75,
      cuerpo: 8.0,
      balance: 8.75,
    },
    metodosSugeridos: ["V60", "Chemex", "Aeropress"],
  },
  {
    id: "lt-04",
    slug: "buenos-aires-bourbon-rosado",
    caficultorId: "cf-04",
    nombre: "Bourbon Rosado Lavado",
    descripcion:
      "Recolección de solo cereza rosada madura, pasada por flotación. Lo que no flota bien se separa y no entra a este lote.",
    variedad: "Bourbon Rosado",
    proceso: "Lavado tradicional",
    altitudMsnm: 1880,
    perfilTostion: "Medio-claro",
    nivel: "reserva",
    estado: "tostado",
    fechaTuesteProgramada: enDias(-3),
    fechaTuesteDeclarada: enDias(-3),
    cupoBolsas: 40,
    cupoVendido: 40,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 43_000 },
      { tipo: "grano", gramos: 500, precio: 76_000 },
      { tipo: "molido", gramos: 500, precio: 76_000 },
    ],
    carta: {
      puntaje: 85.75,
      fuente: "aliado_plataforma",
      entidad: "Laboratorio aliado CAFETEANDO",
      fecha: enDias(-50),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-48),
      notas: ["Manzana roja", "Miel", "Almendra", "Acidez málica"],
      fragancia: 8.5,
      sabor: 8.5,
      acidez: 8.5,
      cuerpo: 8.25,
      balance: 8.5,
    },
    metodosSugeridos: ["V60", "Goteo", "Aeropress"],
  },
  {
    id: "lt-05",
    slug: "la-palma-castillo-sombra",
    caficultorId: "cf-05",
    nombre: "Castillo de Sombra",
    descripcion:
      "Sembrado bajo guamos de más de cincuenta años. Maduración lenta, beneficio lavado clásico y secado en marquesina durante doce días.",
    variedad: "Castillo",
    proceso: "Lavado tradicional",
    altitudMsnm: 1640,
    perfilTostion: "Medio",
    nivel: "origen",
    estado: "tostado",
    fechaTuesteProgramada: enDias(-2),
    fechaTuesteDeclarada: enDias(-2),
    cupoBolsas: 70,
    cupoVendido: 63,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 29_000 },
      { tipo: "grano", gramos: 500, precio: 51_000 },
      { tipo: "molido", gramos: 500, precio: 51_000 },
    ],
    carta: {
      puntaje: 82.5,
      fuente: "laboratorio_cooperativa",
      entidad: "Laboratorio de Calidad · Cooperativa de Risaralda",
      fecha: enDias(-70),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-66),
      notas: ["Chocolate con leche", "Panela", "Nuez tostada"],
      fragancia: 7.75,
      sabor: 8.0,
      acidez: 7.5,
      cuerpo: 8.25,
      balance: 8.0,
    },
    metodosSugeridos: ["Prensa francesa", "Moka", "Greca"],
  },
  {
    id: "lt-06",
    slug: "el-jardin-geisha-lavado",
    caficultorId: "cf-06",
    nombre: "Geisha de Altura",
    descripcion:
      "Geisha sembrada a 2.010 metros, con casi un mes adicional de maduración frente a los lotes de tierra baja. Tostado por el propio Samuel en tostadora de un kilo.",
    variedad: "Geisha",
    proceso: "Lavado, fermentación 48 h",
    altitudMsnm: 2010,
    perfilTostion: "Claro",
    nivel: "reserva",
    estado: "tostado",
    fechaTuesteProgramada: enDias(-4),
    fechaTuesteDeclarada: enDias(-4),
    cupoBolsas: 25,
    cupoVendido: 25,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 58_000 },
      { tipo: "grano", gramos: 500, precio: 104_000 },
      { tipo: "molido", gramos: 500, precio: 104_000 },
    ],
    carta: {
      puntaje: 87.25,
      fuente: "q_grader",
      entidad: "Andrés Villegas · Q Grader #4821",
      fecha: enDias(-35),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-33),
      notas: ["Jazmín", "Maracuyá", "Miel de abejas", "Final prolongado"],
      fragancia: 8.75,
      sabor: 8.75,
      acidez: 8.75,
      cuerpo: 8.0,
      balance: 8.5,
    },
    metodosSugeridos: ["V60", "Chemex", "Sifón"],
  },
  {
    id: "lt-07",
    slug: "la-esperanza-caturra-lavado",
    caficultorId: "cf-01",
    nombre: "Caturra de la Ladera",
    descripcion:
      "El lote de todos los días de La Esperanza. Caturra de la parte media de la finca, beneficio lavado sin complicaciones y un tueste que aguanta bien la greca.",
    variedad: "Caturra",
    proceso: "Lavado tradicional",
    altitudMsnm: 1780,
    perfilTostion: "Medio",
    nivel: "origen",
    estado: "tostado",
    fechaTuesteProgramada: enDias(-12),
    fechaTuesteDeclarada: enDias(-12),
    cupoBolsas: 80,
    cupoVendido: 71,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 28_000 },
      { tipo: "grano", gramos: 500, precio: 49_000 },
      { tipo: "molido", gramos: 500, precio: 49_000 },
    ],
    carta: {
      puntaje: 81.75,
      fuente: "almacafe",
      entidad: "Almacafé · Laboratorio Armenia",
      fecha: enDias(-80),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-77),
      notas: ["Cacao", "Panela", "Cítrico suave"],
      fragancia: 7.5,
      sabor: 7.75,
      acidez: 7.75,
      cuerpo: 8.0,
      balance: 7.75,
    },
    metodosSugeridos: ["Greca", "Prensa francesa", "Goteo"],
  },
  {
    id: "lt-08",
    slug: "el-mirador-bourbon-natural",
    caficultorId: "cf-02",
    nombre: "Bourbon Rosado Natural",
    descripcion:
      "Cereza entera secada al sol sobre zarandas durante veintidós días. Es el lote que más trabajo da y el que más rápido se agota.",
    variedad: "Bourbon Rosado",
    proceso: "Natural",
    altitudMsnm: 1720,
    perfilTostion: "Medio",
    nivel: "reserva",
    estado: "preventa_cerrada",
    fechaTuesteProgramada: enDias(1),
    fechaTuesteDeclarada: null,
    cupoBolsas: 35,
    cupoVendido: 35,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 45_000 },
      { tipo: "grano", gramos: 500, precio: 80_000 },
      { tipo: "molido", gramos: 500, precio: 80_000 },
    ],
    carta: {
      puntaje: 86.0,
      fuente: "laboratorio_cooperativa",
      entidad: "Laboratorio de Calidad · Cooperativa de Caficultores de Caldas",
      fecha: enDias(-45),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-43),
      notas: ["Fresa", "Vino tinto", "Cacao", "Cuerpo alto"],
      fragancia: 8.75,
      sabor: 8.5,
      acidez: 8.25,
      cuerpo: 8.75,
      balance: 8.5,
    },
    metodosSugeridos: ["V60", "Prensa francesa", "Aeropress"],
  },
  {
    id: "lt-09",
    slug: "villa-nohemi-tabi-lavado",
    caficultorId: "cf-03",
    nombre: "Tabi Lavado",
    descripcion:
      "Tabi de la parte alta, con fermentación láctica controlada de 40 horas. Un café de entrada al mundo de las fermentaciones dirigidas.",
    variedad: "Tabi",
    proceso: "Lavado, fermentación láctica",
    altitudMsnm: 1900,
    perfilTostion: "Medio-claro",
    nivel: "origen",
    estado: "tostado",
    fechaTuesteProgramada: enDias(-16),
    fechaTuesteDeclarada: enDias(-16),
    cupoBolsas: 50,
    cupoVendido: 44,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 31_000 },
      { tipo: "grano", gramos: 500, precio: 55_000 },
      { tipo: "molido", gramos: 500, precio: 55_000 },
    ],
    carta: {
      puntaje: 83.5,
      fuente: "aliado_plataforma",
      entidad: "Laboratorio aliado CAFETEANDO",
      fecha: enDias(-90),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-88),
      notas: ["Yogur de frutas", "Uva verde", "Melaza"],
      fragancia: 8.0,
      sabor: 8.0,
      acidez: 8.25,
      cuerpo: 7.75,
      balance: 8.0,
    },
    metodosSugeridos: ["Aeropress", "V60", "Goteo"],
  },
  {
    id: "lt-10",
    slug: "la-palma-tabi-honey",
    caficultorId: "cf-05",
    nombre: "Tabi Honey Rojo",
    descripcion:
      "Honey de secado más largo, dieciocho días, que profundiza la dulzura sin llegar al perfil de un natural.",
    variedad: "Tabi",
    proceso: "Honey rojo",
    altitudMsnm: 1660,
    perfilTostion: "Medio",
    nivel: "origen",
    estado: "preventa_abierta",
    fechaTuesteProgramada: enDias(12),
    fechaTuesteDeclarada: null,
    cupoBolsas: 55,
    cupoVendido: 9,
    presentaciones: [
      { tipo: "grano", gramos: 250, precio: 30_000 },
      { tipo: "grano", gramos: 500, precio: 53_000 },
      { tipo: "molido", gramos: 500, precio: 53_000 },
    ],
    carta: {
      puntaje: 83.0,
      fuente: "laboratorio_cooperativa",
      entidad: "Laboratorio de Calidad · Cooperativa de Risaralda",
      fecha: enDias(-25),
      verificadoPor: "Equipo CAFETEANDO",
      verificadoEn: enDias(-22),
      notas: ["Panela", "Ciruela", "Canela"],
      fragancia: 8.0,
      sabor: 8.0,
      acidez: 7.75,
      cuerpo: 8.25,
      balance: 8.0,
    },
    metodosSugeridos: ["Moka", "Prensa francesa", "Greca"],
  },
];

/* -------------------------------------------------------------------------
   Consultas — en la Fase 1 estas funciones pasan a consultar PostgreSQL
   ------------------------------------------------------------------------- */

export function todosLosLotes(): Lote[] {
  return lotes;
}

/** Solo lo que puede mostrarse en catálogo: verificado y aún no despachado */
export function lotesPublicados(): Lote[] {
  return lotes.filter(
    (l) => l.carta.verificadoPor !== null && l.estado !== "borrador",
  );
}

export function loteporSlug(slug: string): Lote | undefined {
  return lotes.find((l) => l.slug === slug);
}

export function caficultorPorId(id: string): Caficultor | undefined {
  return caficultores.find((c) => c.id === id);
}

export function caficultorPorSlug(slug: string): Caficultor | undefined {
  return caficultores.find((c) => c.slug === slug);
}

export function lotesDeCaficultor(caficultorId: string): Lote[] {
  return lotes.filter((l) => l.caficultorId === caficultorId);
}

/** Lotes en preventa, ordenados por proximidad del tueste */
export function preventasAbiertas(): Lote[] {
  return lotes
    .filter((l) => l.estado === "preventa_abierta")
    .sort(
      (a, b) =>
        new Date(a.fechaTuesteProgramada).getTime() -
        new Date(b.fechaTuesteProgramada).getTime(),
    );
}

/** Lotes ya tostados, del más reciente al más antiguo */
export function recienTostados(): Lote[] {
  return lotes
    .filter((l) => l.fechaTuesteDeclarada !== null)
    .sort(
      (a, b) =>
        new Date(b.fechaTuesteDeclarada!).getTime() -
        new Date(a.fechaTuesteDeclarada!).getTime(),
    );
}

/** Calendario completo de tostión, próximos primero */
export function calendarioDeTostion(): Lote[] {
  return [...lotes].sort(
    (a, b) =>
      new Date(a.fechaTuesteProgramada).getTime() -
      new Date(b.fechaTuesteProgramada).getTime(),
  );
}
