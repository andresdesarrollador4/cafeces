import type { Metadata } from "next";
import { VistaTueste } from "@/components/panel/vista-tueste";

export const metadata: Metadata = {
  title: "Calendario de tostión",
};

export default function Tueste() {
  return <VistaTueste />;
}
