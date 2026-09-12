import type { Config } from "drizzle-kit";

/**
 * Migraciones versionadas desde el primer día — ARQUITECTURA-TECNICA.md, § 4.
 *
 * `DATABASE_URL` es la cadena de conexión directa de Supabase (la del pooler
 * no sirve para migrar). Ver `.env.example`.
 */
export default {
  schema: "./src/lib/db/esquema.ts",
  out: "./migraciones",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  // Supabase trae sus propios esquemas; solo administramos el nuestro.
  schemaFilter: ["public"],
  verbose: true,
  strict: true,
} satisfies Config;
