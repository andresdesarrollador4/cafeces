/**
 * Siembra la base con los datos de `src/lib/datos.ts`.
 *
 *   npm run db:sembrar
 *
 * Son los mismos seis caficultores y diez lotes de la maqueta. Sirven para dos
 * cosas: tener con qué probar que la aplicación y el sitio ven lo mismo, y
 * dejar el catálogo con contenido mientras se vinculan los productores reales.
 *
 * Es idempotente: reejecutarlo actualiza las filas existentes en lugar de
 * duplicarlas. No borra nada, así que correrlo sobre una base con lotes reales
 * no se los lleva por delante — solo repone los de ejemplo.
 *
 * Escribe con la llave de servicio, que se salta RLS. Es correcto aquí y solo
 * aquí: es el equipo sembrando, no un caficultor. Esa llave nunca va al APK.
 */

import { createClient } from "@supabase/supabase-js";
import { caficultores, lotes } from "../src/lib/datos.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !llave) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local.",
  );
  process.exit(1);
}

const sb = createClient(url, llave, { auth: { persistSession: false } });

/** ISO → "2026-09-20", que es lo que espera una columna `date` */
function comoFecha(iso) {
  if (!iso) return null;
  const f = new Date(iso);
  if (Number.isNaN(f.getTime())) return null;
  const mes = String(f.getMonth() + 1).padStart(2, "0");
  const dia = String(f.getDate()).padStart(2, "0");
  return `${f.getFullYear()}-${mes}-${dia}`;
}

function reventar(etiqueta, error) {
  if (!error) return;
  console.error(`\n${etiqueta}:\n`, error.message ?? error);
  process.exit(1);
}

/* --- Caficultores --- */

const { error: errorCaficultores } = await sb.from("caficultores").upsert(
  caficultores.map((c) => ({
    id: c.id,
    slug: c.slug,
    nombre: c.nombre,
    finca: c.finca,
    vereda: c.vereda,
    municipio: c.municipio,
    departamento: c.departamento,
    altitud_msnm: c.altitudMsnm,
    hectareas: c.hectareas,
    lema: c.lema,
    historia: c.historia,
    variedades: c.variedades,
    modalidad_despacho: c.modalidadDespacho,
    es_fundador: c.esFundador,
    vinculado_desde: c.vinculadoDesde,
    iniciales: c.iniciales,
  })),
  { onConflict: "id" },
);
reventar("No se pudieron sembrar los caficultores", errorCaficultores);
console.log(`  ✓  ${caficultores.length} caficultores`);

/* --- Lotes ---
   La llave de servicio se salta los disparadores que protegen la verificación
   y la fecha de tueste, así que aquí sí se escriben: son datos de ejemplo que
   necesitan verse publicados y ya tostados para que el catálogo tenga sentido. */

const { error: errorLotes } = await sb.from("lotes").upsert(
  lotes.map((l) => ({
    id: l.id,
    caficultor_id: l.caficultorId,
    slug: l.slug,
    nombre: l.nombre,
    descripcion: l.descripcion,
    variedad: l.variedad,
    proceso: l.proceso,
    altitud_msnm: l.altitudMsnm,
    perfil_tostion: l.perfilTostion,
    nivel: l.nivel,
    estado: l.estado,
    fecha_tueste_programada: comoFecha(l.fechaTuesteProgramada),
    fecha_tueste_declarada: comoFecha(l.fechaTuesteDeclarada),
    cupo_bolsas: l.cupoBolsas,
    cupo_vendido: l.cupoVendido,
    metodos_sugeridos: l.metodosSugeridos,
    carta_puntaje: l.carta.puntaje,
    carta_fuente: l.carta.fuente,
    carta_entidad: l.carta.entidad,
    carta_fecha: comoFecha(l.carta.fecha),
    carta_verificado_por: l.carta.verificadoPor,
    carta_verificado_en: l.carta.verificadoEn,
    carta_notas: l.carta.notas,
    carta_fragancia: l.carta.fragancia,
    carta_sabor: l.carta.sabor,
    carta_acidez: l.carta.acidez,
    carta_cuerpo: l.carta.cuerpo,
    carta_balance: l.carta.balance,
  })),
  { onConflict: "id" },
);
reventar("No se pudieron sembrar los lotes", errorLotes);
console.log(`  ✓  ${lotes.length} lotes`);

/* --- Presentaciones ---
   Se reemplazan enteras por lote: son tres o cuatro filas y no tienen id
   estable en `datos.ts`, así que compararlas costaría más de lo que ahorra. */

const idsLotes = lotes.map((l) => l.id);

const { error: errorBorrado } = await sb
  .from("presentaciones")
  .delete()
  .in("lote_id", idsLotes);
reventar("No se pudieron limpiar las presentaciones", errorBorrado);

const filas = lotes.flatMap((l) =>
  l.presentaciones.map((p, orden) => ({
    lote_id: l.id,
    tipo: p.tipo,
    gramos: p.gramos,
    precio: p.precio,
    orden,
  })),
);

const { error: errorPresentaciones } = await sb
  .from("presentaciones")
  .insert(filas);
reventar("No se pudieron sembrar las presentaciones", errorPresentaciones);
console.log(`  ✓  ${filas.length} presentaciones`);

console.log(
  "\nListo. Falta asociarle una cuenta a cada caficultor para que pueda entrar\n" +
    "desde la app — ver «Abrirle la cuenta a un caficultor» en el README.",
);
