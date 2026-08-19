import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finalizar el pedido",
  robots: { index: false, follow: false },
};

export default function LayoutCheckout({ children }: LayoutProps<"/checkout">) {
  return children;
}
