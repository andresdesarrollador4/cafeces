import type { Metadata } from "next";
import { VistaPerfil } from "@/components/panel/vista-perfil";

export const metadata: Metadata = {
  title: "Mi perfil y mi finca",
};

export default function Perfil() {
  return <VistaPerfil />;
}
