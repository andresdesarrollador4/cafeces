import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { Encabezado } from "@/components/encabezado";
import { Pie } from "@/components/pie";
import { ProveedorCarrito } from "@/components/carrito/contexto";
import { SoloSitio } from "@/components/solo-sitio";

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
  metadataBase: new URL("https://cafeteando.com"),
  title: {
    default: "CAFETEANDO — Café de especialidad recién tostado, directo del caficultor",
    template: "%s · CAFETEANDO",
  },
  description:
    "Compre café de especialidad colombiano directamente al caficultor que lo produce. Se tuesta después de que usted compra: ningún café con más de 20 días de tostado.",
  keywords: [
    "café de especialidad",
    "café colombiano",
    "café recién tostado",
    "Eje Cafetero",
    "comprar café directo del productor",
  ],
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "CAFETEANDO",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ProveedorCarrito>
          <SoloSitio>
            <Encabezado />
          </SoloSitio>
          <main className="flex-1">{children}</main>
          <SoloSitio>
            <Pie />
          </SoloSitio>
        </ProveedorCarrito>
      </body>
    </html>
  );
}
