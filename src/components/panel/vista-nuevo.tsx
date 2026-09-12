"use client";

/**
 * Registro de un lote nuevo.
 *
 * Pide solo lo mínimo para abrir el borrador. La carta de cata, los precios y
 * el cupo se completan después, en el editor: pedirlo todo de una vez es la
 * forma más rápida de que un caficultor abandone el formulario.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Lote } from "@/lib/tipos";
import { comoSlug, idDeLoteNuevo, rutaLote } from "@/lib/almacen-panel";
import { nivelPorPuntaje } from "@/lib/negocio";
import { hoyISO } from "@/lib/formato";
import { Contenido, TituloPanel } from "./cascaron";
import { Aviso, Boton, Campo, Rejilla, Seccion } from "./campos";
import { usePanel } from "./sesion";

/** Dos semanas da tiempo de vender la preventa antes de encender el tostador */
const DIAS_HASTA_EL_PRIMER_TUESTE = 14;

function enDias(dias: number): string {
  const f = new Date();
  return new Date(f.getFullYear(), f.getMonth(), f.getDate() + dias, 12).toISOString();
}

export function VistaNuevo() {
  const { caficultor, crearLote, estado } = usePanel();
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [variedad, setVariedad] = useState("");
  const [proceso, setProceso] = useState("");
  const [altitud, setAltitud] = useState(caficultor?.altitudMsnm ?? 0);

  if (!caficultor) return null;

  const valido = nombre.trim().length > 0;

  function registrar() {
    if (!caficultor || !valido) return;

    const id = idDeLoteNuevo(estado);
    const finca = caficultor.finca.replace(/^finca\s+/i, "");

    const lote: Lote = {
      id,
      slug: comoSlug(`${finca} ${nombre}`) || comoSlug(`${finca} ${id}`),
      caficultorId: caficultor.id,
      nombre: nombre.trim(),
      descripcion: "",
      variedad: variedad.trim(),
      proceso: proceso.trim(),
      altitudMsnm: altitud,
      perfilTostion: "Medio",
      // El nivel se deriva del puntaje; arranca en Origen y sube solo si la
      // carta lo sostiene.
      nivel: nivelPorPuntaje(0),
      estado: "borrador",
      fechaTuesteProgramada: enDias(DIAS_HASTA_EL_PRIMER_TUESTE),
      fechaTuesteDeclarada: null,
      cupoBolsas: 0,
      cupoVendido: 0,
      presentaciones: [
        { tipo: "grano", gramos: 250, precio: 0 },
        { tipo: "grano", gramos: 500, precio: 0 },
      ],
      carta: {
        puntaje: 0,
        fuente: "q_grader",
        entidad: "",
        fecha: hoyISO(),
        verificadoPor: null,
        verificadoEn: null,
        notas: [],
        fragancia: 0,
        sabor: 0,
        acidez: 0,
        cuerpo: 0,
        balance: 0,
      },
      metodosSugeridos: [],
    };

    crearLote(lote);
    router.push(rutaLote(id));
  }

  return (
    <Contenido>
      <TituloPanel
        titulo="Registrar un café"
        descripcion="Un lote por cosecha. Si el mismo café sale de dos tuestes distintos, son dos lotes."
      />

      <div className="mt-8 max-w-2xl space-y-6">
        <Seccion titulo="Lo mínimo para abrir el borrador">
          <Campo
            etiqueta="Nombre del lote"
            valor={nombre}
            placeholder="Pink Bourbon Lavado"
            ayuda="Como quiere que aparezca en la tienda."
            alCambiar={setNombre}
          />

          <div className="mt-5">
            <Rejilla>
              <Campo
                etiqueta="Variedad"
                valor={variedad}
                placeholder="Caturra, Castillo, Geisha…"
                alCambiar={setVariedad}
              />
              <Campo
                etiqueta="Proceso"
                valor={proceso}
                placeholder="Lavado, honey, natural…"
                alCambiar={setProceso}
              />
              <Campo
                etiqueta="Altura del lote"
                tipo="number"
                sufijo="msnm"
                valor={altitud}
                ayuda="Puede diferir de la altura promedio de la finca."
                alCambiar={(v) => setAltitud(Number(v) || 0)}
              />
            </Rejilla>
          </div>

          <div className="mt-6">
            <Aviso>
              Queda como borrador: no se ve en la tienda hasta que complete la
              carta de cata, los precios y el cupo, y el equipo verifique.
            </Aviso>
          </div>

          <div className="mt-5 flex gap-2">
            <Boton tono="primario" onClick={registrar} disabled={!valido}>
              Crear borrador
            </Boton>
            <Boton onClick={() => router.push("/panel/cafes")}>Cancelar</Boton>
          </div>
        </Seccion>
      </div>
    </Contenido>
  );
}
