import type { Metadata } from "next";
import { VistaNuevo } from "@/components/panel/vista-nuevo";

export const metadata: Metadata = {
  title: "Registrar un café",
};

export default function NuevoCafe() {
  return <VistaNuevo />;
}
