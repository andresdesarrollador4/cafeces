"use client";

/**
 * Perfil del caficultor y de la finca.
 *
 * Es la mitad de la propuesta de valor del sitio: el comprador paga más porque
 * sabe quién sembró el café. Por eso la historia es un campo de primera clase
 * y no un "acerca de" opcional.
 */

import Link from "next/link";
import { useState } from "react";
import type { Caficultor, ModalidadDespacho } from "@/lib/tipos";
import { requisitosDelPerfil } from "@/lib/negocio";
import { TarjetaCaficultor } from "@/components/tarjeta-caficultor";
import { Contenido, EstadoDeSincronizacion, TituloPanel } from "./cascaron";
import {
  AreaTexto,
  BarraGuardar,
  Campo,
  Etiquetas,
  Parrafos,
  Rejilla,
  Seccion,
  Selector,
} from "./campos";
import { ListaRequisitos } from "./requisitos";
import { usePanel } from "./sesion";

const DESPACHOS: { valor: ModalidadDespacho; texto: string }[] = [
  { valor: "gestion", texto: "La plataforma gestiona la transportadora" },
  { valor: "punto_entrega", texto: "Entrego en un punto de acopio" },
  { valor: "propio", texto: "Despacho yo mismo" },
];

export function VistaPerfil() {
  const { caficultor } = usePanel();
  if (!caficultor) return null;
  // La clave remonta el formulario si se cambia de sesión, para que el estado
  // local nunca quede sembrado con los datos de otra finca.
  return <FormularioPerfil key={caficultor.id} inicial={caficultor} />;
}

function FormularioPerfil({ inicial }: { inicial: Caficultor }) {
  const { guardarPerfil } = usePanel();
  const [datos, setDatos] = useState<Caficultor>(inicial);

  const sucio = JSON.stringify(datos) !== JSON.stringify(inicial);
  const requisitos = requisitosDelPerfil(datos);

  function cambiar<C extends keyof Caficultor>(campo: C, valor: Caficultor[C]) {
    setDatos((d) => ({ ...d, [campo]: valor }));
  }

  return (
    <Contenido>
      <TituloPanel
        titulo="Mi perfil y mi finca"
        descripcion="Lo que aparece en su página de productor y en cada café que publique."
      />

      <div className="mt-8 space-y-6">
        <ListaRequisitos
          titulo="Estado del perfil"
          requisitos={requisitos}
        />

        <Seccion
          titulo="Identificación"
          descripcion="Su nombre y el de la finca, tal como quiere que los vea el comprador."
        >
          <Rejilla>
            <Campo
              etiqueta="Nombre del caficultor"
              valor={datos.nombre}
              alCambiar={(v) => cambiar("nombre", v)}
            />
            <Campo
              etiqueta="Nombre de la finca"
              valor={datos.finca}
              alCambiar={(v) => cambiar("finca", v)}
            />
            <Campo
              etiqueta="Vereda"
              valor={datos.vereda}
              alCambiar={(v) => cambiar("vereda", v)}
            />
            <Campo
              etiqueta="Municipio"
              valor={datos.municipio}
              alCambiar={(v) => cambiar("municipio", v)}
            />
            <Campo
              etiqueta="Departamento"
              valor={datos.departamento}
              alCambiar={(v) => cambiar("departamento", v)}
            />
            <Campo
              etiqueta="Iniciales"
              valor={datos.iniciales}
              maxLength={3}
              ayuda="Van sobre el marcador gráfico mientras no haya fotografía."
              alCambiar={(v) => cambiar("iniciales", v.toUpperCase())}
            />
          </Rejilla>
        </Seccion>

        <Seccion
          titulo="La finca"
          descripcion="La altura explica buena parte del perfil de taza. Es el dato técnico que más se compara."
        >
          <Rejilla>
            <Campo
              etiqueta="Altura"
              tipo="number"
              sufijo="msnm"
              valor={datos.altitudMsnm}
              alCambiar={(v) => cambiar("altitudMsnm", Number(v) || 0)}
            />
            <Campo
              etiqueta="Área sembrada"
              tipo="number"
              step="0.1"
              sufijo="ha"
              valor={datos.hectareas}
              alCambiar={(v) => cambiar("hectareas", Number(v) || 0)}
            />
          </Rejilla>

          <div className="mt-5">
            <Etiquetas
              etiqueta="Variedades sembradas"
              valores={datos.variedades}
              ayuda="Caturra, Castillo, Pink Bourbon, Geisha… las que tenga en la finca."
              alCambiar={(v) => cambiar("variedades", v)}
            />
          </div>

          <div className="mt-5">
            <Selector
              etiqueta="Cómo despacha"
              valor={datos.modalidadDespacho}
              opciones={DESPACHOS}
              ayuda="Determina quién lleva el café hasta el comprador."
              alCambiar={(v) => cambiar("modalidadDespacho", v)}
            />
          </div>
        </Seccion>

        <Seccion
          titulo="Su historia"
          descripcion="No es relleno: es la razón por la que alguien paga por su café más que por uno de supermercado. Escriba como habla."
        >
          <AreaTexto
            etiqueta="Frase que lo resume"
            valor={datos.lema}
            filas={2}
            ayuda="Una sola línea. Va como titular de su tarjeta en el listado de productores."
            alCambiar={(v) => cambiar("lema", v)}
          />

          <div className="mt-5">
            <Parrafos
              etiqueta="Historia de la finca"
              valores={datos.historia}
              ayuda="Tres párrafos funcionan bien: de dónde viene la finca, qué cambió usted, y qué lo distingue hoy."
              alCambiar={(v) => cambiar("historia", v)}
            />
          </div>
        </Seccion>

        <Seccion
          titulo="Así lo ve el comprador"
          descripcion="La misma tarjeta que aparece en el listado de caficultores del sitio."
        >
          <div className="max-w-sm">
            <TarjetaCaficultor caficultor={datos} />
          </div>
        </Seccion>

        <CuentaYSesion />
      </div>

      <BarraGuardar
        sucio={sucio}
        alGuardar={() => guardarPerfil(datos)}
        alDescartar={() => setDatos(inicial)}
      />
    </Contenido>
  );
}

/**
 * Salir y ver el sitio, en el teléfono.
 *
 * En escritorio estas dos acciones viven al pie del menú lateral. La barra
 * inferior no tiene dónde ponerlas —sus cinco espacios son para navegar— así
 * que van aquí, al final de «Mi finca», que es donde uno busca lo que tiene que
 * ver con su cuenta. En pantalla ancha se ocultan para no duplicarlas.
 */
function CuentaYSesion() {
  const { salir } = usePanel();

  return (
    <section className="lg:hidden">
      <h2 className="versalita mb-3 text-tinta-suave">Su cuenta</h2>

      <div className="rounded-lg border border-linea bg-crema px-4 py-4">
        <EstadoDeSincronizacion />
      </div>

      <div className="mt-3 space-y-2.5">
        <Link
          href="/"
          className="flex min-h-12 items-center justify-center rounded-md border border-linea-fuerte px-4 text-sm text-tostado transition-colors hover:border-cobre hover:text-cobre"
        >
          Ver el sitio como comprador
        </Link>
        <button
          type="button"
          onClick={() => void salir()}
          className="flex min-h-12 w-full items-center justify-center rounded-md px-4 text-sm text-tinta-suave transition-colors hover:text-cobre"
        >
          Salir del panel
        </button>
      </div>
    </section>
  );
}
