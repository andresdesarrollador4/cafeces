import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Su carrito",
  robots: { index: false, follow: false },
};

export default function LayoutCarrito({ children }: LayoutProps<"/carrito">) {
  return children;
}
