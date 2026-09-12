"use client";

/**
 * El camino del café hasta la tienda.
 *
 * Es la vista que contesta la pregunta que hace todo caficultor nuevo: «¿y qué
 * tengo que hacer para que mi café salga en la página?». Cada paso está atado
 * a los mismos requisitos que evalúa el resto del panel, así que nunca puede
 * decir que falta algo distinto de lo que dice el editor del lote.
 */

import Link from "next/link";
import {
  DIAS_RECIEN_TOSTADO,
  estaPublicado,
  nombreEstado,
  pendientesDelCaficultor,
  requisitosDelLote,
  requisitosDelPerfil,
  transicionesDeLote,
} from "@/lib/negocio";
import { InsigniaEstado } from "@/components/insignias";
import { rutaLote } from "@/lib/almacen-panel";
import { Contenido, TituloPanel } from "./cascaron";
import { Aviso, Seccion } from "./campos";
import { ListaRequisitos } from "./requisitos";
import { usePanel } from "./sesion";

const PASOS = [
  {
    titulo: "Arme su perfil",
    texto:
      "Su historia, su finca y sus variedades. Sin perfil, un café publicado queda sin quién lo respalde.",
    donde: "Aparece en el listado de caficultores y debajo de cada café suyo.",
    href: "/panel/perfil",
    enlace: "Ir a mi perfil",
  },
  {
    titulo: "Registre el lote",
    texto:
      "Nombre, descripción, variedad, proceso, altura, presentaciones y precios. Un lote por cosecha.",
    donde: "Todavía no se ve en ninguna parte: es un borrador suyo.",
    href: "/panel/cafes/nuevo",
    enlace: "Registrar un café",
  },
  {
    titulo: "Cargue la carta de cata",
    texto:
      "El puntaje, quién catató y las notas. De ahí sale el nivel del catálogo, que el sistema calcula solo.",
    donde: "Es el requisito que separa café de especialidad de café corriente.",
    href: "/panel/cafes",
    enlace: "Ver mis cafés",
  },
  {
    titulo: "Envíelo a verificación",
    texto:
      "El equipo de CAFETEANDO contrasta la carta con el laboratorio que la firmó. Es lo que hace creíble el puntaje frente al comprador.",
    donde: "Mientras se verifica, el lote no se publica.",
    href: "/panel/cafes",
    enlace: "Ver mis cafés",
  },
  {
    titulo: "Abra la preventa",
    texto:
      "Define el cupo y la fecha de tueste. En ese momento el café sale a la tienda y empieza a recibir pedidos.",
    donde: "Portada, catálogo de cafés, su perfil y el calendario de tostión.",
    href: "/panel/cafes",
    enlace: "Ver mis cafés",
  },
  {
    titulo: "Tueste y decláralo",
    texto:
      "El día comprometido usted tuesta y lo declara desde el panel. Desde esa fecha el sitio calcula la frescura.",
    donde: `Sale marcado como «Recién tostado» los primeros ${DIAS_RECIEN_TOSTADO} días.`,
    href: "/panel/tueste",
    enlace: "Ir al calendario",
  },
] as const;

export function VistaPublicar() {
  const { caficultor, lotes } = usePanel();
  if (!caficultor) return null;

  const publicados = lotes.filter(estaPublicado);

  return (
    <Contenido>
      <TituloPanel
        titulo="Cómo se publica su café"
        descripcion="Seis pasos entre el borrador y la portada. Ninguno se puede saltar, y todos menos uno dependen de usted."
      />

      <div className="mt-8 space-y-6">
        <Aviso tono={publicados.length > 0 ? "bien" : "atencion"}>
          {publicados.length > 0 ? (
            <>
              Tiene {publicados.length}{" "}
              {publicados.length === 1 ? "café visible" : "cafés visibles"} en la
              tienda.{" "}
              <Link href="/cafes" className="underline">
                Véalos como los ve un comprador
              </Link>
              .
            </>
          ) : (
            <>
              Todavía no tiene cafés visibles en la tienda. Siga los pasos de
              abajo: el panel le va diciendo qué falta en cada uno.
            </>
          )}
        </Aviso>

        <ol className="grid gap-4 md:grid-cols-2">
          {PASOS.map((paso, i) => (
            <li
              key={paso.titulo}
              className="flex flex-col rounded-lg border border-linea bg-crema p-5"
            >
              <span className="cifra titular text-2xl leading-none text-cobre">
                {i + 1}
              </span>
              <h3 className="titular mt-2 text-lg leading-tight">
                {paso.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-tostado">
                {paso.texto}
              </p>
              <p className="mt-3 border-t border-linea pt-3 text-xs leading-relaxed text-tinta-suave">
                <span className="versalita text-tostado">Dónde se ve · </span>
                {paso.donde}
              </p>
              <Link
                href={paso.href}
                className="mt-4 self-start text-sm text-cobre transition-colors hover:underline"
              >
                {paso.enlace}
              </Link>
            </li>
          ))}
        </ol>

        <ListaRequisitos
          titulo="Su perfil"
          descripcion="Aplica a todos sus cafés por igual."
          requisitos={requisitosDelPerfil(caficultor)}
        />

        <Seccion
          titulo="Lote por lote"
          descripcion="Dónde va cada uno de sus cafés y cuál es su siguiente paso."
        >
          {lotes.length === 0 ? (
            <p className="text-sm text-tinta-suave">
              Todavía no tiene cafés registrados.
            </p>
          ) : (
            <ul className="space-y-3">
              {lotes.map((lote) => {
                const falta = pendientesDelCaficultor(requisitosDelLote(lote));
                const siguiente = transicionesDeLote(lote).find(
                  (t) => t.responsable === "caficultor",
                );
                const enEspera = transicionesDeLote(lote).some(
                  (t) => t.responsable === "plataforma",
                );

                return (
                  <li
                    key={lote.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-linea bg-hueso p-4"
                  >
                    <div className="min-w-0 max-w-xl">
                      <p className="truncate font-medium text-espresso">
                        {lote.nombre || "Lote sin nombre"}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-tinta-suave">
                        {falta.length > 0
                          ? `Le faltan ${falta.length} ${falta.length === 1 ? "dato" : "datos"}: ${falta.map((f) => f.titulo.toLowerCase()).join(", ")}.`
                          : enEspera
                            ? "Está con el equipo de CAFETEANDO, esperando la verificación de la carta."
                            : estaPublicado(lote)
                              ? `Visible en la tienda como ${nombreEstado(lote.estado).toLowerCase()}.`
                              : "Completo. Solo falta dar el siguiente paso."}
                      </p>
                      {siguiente && (
                        <p className="mt-1.5 text-sm text-cobre">
                          Siguiente paso: {siguiente.accion.toLowerCase()}.
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <InsigniaEstado estado={lote.estado} />
                      <Link
                        href={rutaLote(lote.id)}
                        className="text-sm text-cobre transition-colors hover:underline"
                      >
                        Abrir el lote
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Seccion>
      </div>
    </Contenido>
  );
}
