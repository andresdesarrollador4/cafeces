import type { Metadata } from "next";
import { VistaPublicar } from "@/components/panel/vista-publicar";

export const metadata: Metadata = {
  title: "Cómo se publica su café",
};

export default function Publicar() {
  return <VistaPublicar />;
}
