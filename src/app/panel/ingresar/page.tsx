import type { Metadata } from "next";
import { VistaIngresar } from "@/components/panel/vista-ingresar";

export const metadata: Metadata = {
  title: "Entrar",
};

export default function Ingresar() {
  return <VistaIngresar />;
}
