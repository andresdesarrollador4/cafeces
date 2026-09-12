import type { Metadata } from "next";
import { VistaCafes } from "@/components/panel/vista-cafes";

export const metadata: Metadata = {
  title: "Mis cafés",
};

export default function Cafes() {
  return <VistaCafes />;
}
