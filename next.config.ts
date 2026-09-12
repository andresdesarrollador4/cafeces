import type { NextConfig } from "next";

/**
 * `APP_MOVIL=1` compila el panel del caficultor como sitio estático para
 * empaquetarlo en el APK con Capacitor. Es la misma aplicación y el mismo
 * código de negocio: cambia el destino, no la lógica.
 *
 * - `pageExtensions` reducido a `movil.tsx` deja por fuera todas las páginas de
 *   la tienda. No es un filtro posterior: para esta compilación esas rutas no
 *   existen, así que ni siquiera se intenta prerenderizarlas. Por eso el panel
 *   se refleja en archivos `*.movil.tsx` — capas de tres líneas sobre las
 *   páginas reales.
 * - `output: "export"` porque dentro del teléfono no hay servidor de Next.
 * - `trailingSlash` para que cada ruta quede como carpeta con su `index.html`,
 *   que es lo que el servidor local de Capacitor sabe resolver.
 */
const paraElAPK = process.env.APP_MOVIL === "1";

const nextConfig: NextConfig = paraElAPK
  ? {
      pageExtensions: ["movil.tsx"],
      output: "export",
      distDir: ".next-movil",
      trailingSlash: true,
      images: { unoptimized: true },
      typescript: { tsconfigPath: "tsconfig.movil.json" },
    }
  : {};

export default nextConfig;
