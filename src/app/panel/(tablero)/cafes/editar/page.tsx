import { Suspense } from "react";
import type { Metadata } from "next";
import { EditorLoteDesdeRuta } from "@/components/panel/editor-lote";

export const metadata: Metadata = {
  title: "Editar café",
};

/**
 * El lote a editar viaja en `?id=`, no en el segmento de la ruta.
 *
 * Es lo que permite que el panel se exporte como sitio estático para el APK:
 * un lote registrado desde el teléfono no existe al momento de compilar, así
 * que no puede haber una página generada por id. Con el id en la consulta,
 * una sola página sirve todos los lotes, los del catálogo y los que el
 * caficultor cree después.
 */
export default function EditarCafe() {
  return (
    <Suspense>
      <EditorLoteDesdeRuta />
    </Suspense>
  );
}
