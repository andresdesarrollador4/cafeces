/**
 * Aplica las migraciones de `migraciones/` en orden.
 *
 *   npm run db:migrar
 *
 * No usa el migrador de drizzle-kit a propósito: la migración 0001 son
 * políticas RLS y disparadores escritos a mano, que drizzle no genera ni sabe
 * versionar. Aplicar los archivos en orden y anotar cuáles ya se aplicaron es
 * todo lo que este proyecto necesita, y se entiende leyéndolo.
 *
 * Requiere DATABASE_URL en `.env.local` — la conexión directa de Supabase, no
 * la del pooler: el pooler no soporta las sentencias DDL de aquí.
 */

import { readdir, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const carpeta = join(raiz, "migraciones");

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "Falta DATABASE_URL. Copie .env.example como .env.local y llénelo.",
  );
  process.exit(1);
}

const sql = postgres(url, { max: 1, onnotice: () => {} });

try {
  await sql`
    create table if not exists public.migraciones_aplicadas (
      archivo text primary key,
      aplicada_en timestamptz not null default now()
    )
  `;

  const aplicadas = new Set(
    (await sql`select archivo from public.migraciones_aplicadas`).map(
      (f) => f.archivo,
    ),
  );

  const archivos = (await readdir(carpeta))
    .filter((n) => n.endsWith(".sql"))
    .sort();

  let cuantas = 0;

  for (const archivo of archivos) {
    if (aplicadas.has(archivo)) {
      console.log(`  ·  ${archivo} (ya estaba)`);
      continue;
    }

    const contenido = await readFile(join(carpeta, archivo), "utf8");

    // Cada migración entra completa o no entra: si falla a la mitad, dejar la
    // base con la mitad de unas políticas RLS puestas es peor que no tocarla.
    await sql.begin(async (tx) => {
      await tx.unsafe(contenido);
      await tx`
        insert into public.migraciones_aplicadas (archivo) values (${archivo})
      `;
    });

    console.log(`  ✓  ${archivo}`);
    cuantas++;
  }

  console.log(
    cuantas === 0
      ? "\nLa base ya estaba al día."
      : `\n${cuantas} ${cuantas === 1 ? "migración aplicada" : "migraciones aplicadas"}.`,
  );
} catch (e) {
  console.error("\nLa migración falló:\n", e.message ?? e);
  process.exitCode = 1;
} finally {
  await sql.end();
}
