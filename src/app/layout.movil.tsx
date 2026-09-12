import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

/**
 * Raíz de la aplicación móvil del caficultor.
 *
 * Es el gemelo de `layout.tsx` sin nada de la tienda: ni carrito, ni
 * encabezado, ni pie, ni metadatos de SEO. Dentro del teléfono no hay
 * buscadores que atender ni comprador que navegue — se entra a trabajar.
 *
 * Los archivos `*.movil.tsx` solo los ve la compilación del APK, que corre con
 * `pageExtensions: ["movil.tsx"]`. Para el sitio web no existen.
 */

const display = Fraunces({
  variable: "--fuente-display",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const sans = Inter({
  variable: "--fuente-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Panel del caficultor",
    template: "%s · CAFETEANDO",
  },
};

export const viewport: Viewport = {
  // La app ocupa la pantalla completa y no se deja hacer zoom por accidente
  // mientras se llena un formulario con las manos ocupadas.
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f3ec",
};

export default function RaizMovil({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es-CO"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
