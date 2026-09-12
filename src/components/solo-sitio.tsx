"use client";

import { usePathname } from "next/navigation";

/**
 * Oculta el encabezado y el pie de la tienda dentro del panel del caficultor.
 *
 * El panel vive bajo el mismo layout raíz para no duplicar fuentes ni estilos,
 * pero es otra aplicación: tiene su propio menú lateral y no debe arrastrar la
 * navegación de compra.
 */
export function SoloSitio({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();
  if (ruta.startsWith("/panel")) return null;
  return <>{children}</>;
}
