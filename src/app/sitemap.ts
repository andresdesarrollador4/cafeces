import type { MetadataRoute } from "next";
import { caficultores, lotes } from "@/lib/datos";

const BASE = "https://cafeteando.com";

/**
 * El tráfico orgánico es el único canal de adquisición que la economía del
 * modelo soporta (MODELO-DE-NEGOCIO.md, sección 8). El sitemap no es un
 * detalle: es infraestructura comercial.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const estaticas = [
    { url: "/", priority: 1 },
    { url: "/cafes", priority: 0.9 },
    { url: "/calendario", priority: 0.9 },
    { url: "/caficultores", priority: 0.8 },
    { url: "/como-funciona", priority: 0.7 },
    { url: "/para-caficultores", priority: 0.7 },
  ].map((p) => ({
    url: `${BASE}${p.url}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p.priority,
  }));

  const fichas = lotes.map((l) => ({
    url: `${BASE}/cafes/${l.slug}`,
    lastModified: new Date(l.fechaTuesteDeclarada ?? l.fechaTuesteProgramada),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const perfiles = caficultores.map((c) => ({
    url: `${BASE}/caficultores/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...estaticas, ...fichas, ...perfiles];
}
