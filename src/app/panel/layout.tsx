import type { Metadata } from "next";
import { ProveedorPanel } from "@/components/panel/sesion";

export const metadata: Metadata = {
  title: {
    default: "Panel del caficultor",
    template: "%s · Panel CAFETEANDO",
  },
  // El panel es trabajo interno del productor: no tiene nada que hacer en
  // buscadores, y el SEO del sitio público no debe competir consigo mismo.
  robots: { index: false, follow: false },
};

export default function LayoutPanel({ children }: LayoutProps<"/panel">) {
  return <ProveedorPanel>{children}</ProveedorPanel>;
}
