import { CascaronPanel } from "@/components/panel/cascaron";

/**
 * Todo lo que va dentro del panel ya con sesión. `/panel/ingresar` queda por
 * fuera de este grupo a propósito: es la única vista sin menú lateral.
 */
export default function LayoutTablero({ children }: { children: React.ReactNode }) {
  return <CascaronPanel>{children}</CascaronPanel>;
}
