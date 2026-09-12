"use client";

/**
 * Calendario de tostión del caficultor.
 *
 * Es la mecánica central del modelo: el comprador paga antes y el café se
 * tuesta contra una fecha comprometida. Dos acciones viven aquí — mover la
 * fecha programada y declarar el tueste el día que ocurre.
 */

import type { Lote } from "@/lib/tipos";
import {
  DIAS_FRESCURA_GRANO,
  DIAS_RECIEN_TOSTADO,
  cupoRestante,
  diasDesde,
  diasHasta,
  estadoFrescura,
} from "@/lib/negocio";
import { desdeValorFecha, fechaLarga, hoyISO, valorFecha } from "@/lib/formato";
import { InsigniaEstado, InsigniaFrescura } from "@/components/insignias";
import { Contenido, TituloPanel } from "./cascaron";
import { Aviso, Boton, Seccion } from "./campos";
import { usePanel } from "./sesion";

export function VistaTueste() {
  const { lotes } = usePanel();

  const programados = lotes
    .filter((l) => l.fechaTuesteDeclarada === null)
    .sort(
      (a, b) =>
        new Date(a.fechaTuesteProgramada).getTime() -
        new Date(b.fechaTuesteProgramada).getTime(),
    );

  const tostados = lotes
    .filter((l) => l.fechaTuesteDeclarada !== null)
    .sort(
      (a, b) =>
        new Date(b.fechaTuesteDeclarada!).getTime() -
        new Date(a.fechaTuesteDeclarada!).getTime(),
    );

  return (
    <Contenido>
      <TituloPanel
        titulo="Calendario de tostión"
        descripcion="La fecha que usted pone aquí es la que el comprador ve al pagar. Cumplirla es todo el modelo."
      />

      <div className="mt-8 space-y-6">
        <Aviso>
          La frescura nunca se escribe a mano: el sitio la calcula desde el día
          en que usted declara el tueste. Los primeros {DIAS_RECIEN_TOSTADO}{" "}
          días el café aparece como «Recién tostado», y a los{" "}
          {DIAS_FRESCURA_GRANO} sale de la ventana de frescura en grano.
        </Aviso>

        <Seccion
          titulo="Tuestes programados"
          descripcion="Lo que todavía no ha tostado. Mueva la fecha si necesita, pero recuerde que hay gente que ya pagó contra ella."
        >
          {programados.length === 0 ? (
            <p className="text-sm text-tinta-suave">
              No tiene tuestes pendientes.
            </p>
          ) : (
            <ul className="space-y-3">
              {programados.map((lote) => (
                <FilaProgramado key={lote.id} lote={lote} />
              ))}
            </ul>
          )}
        </Seccion>

        <Seccion
          titulo="Ya tostados"
          descripcion="Desde la fecha declarada corre el contador de frescura que ve el comprador."
        >
          {tostados.length === 0 ? (
            <p className="text-sm text-tinta-suave">
              Todavía no ha declarado ningún tueste.
            </p>
          ) : (
            <ul className="space-y-3">
              {tostados.map((lote) => (
                <FilaTostado key={lote.id} lote={lote} />
              ))}
            </ul>
          )}
        </Seccion>
      </div>
    </Contenido>
  );
}

function FilaProgramado({ lote }: { lote: Lote }) {
  const { guardarLote } = usePanel();
  const dias = diasHasta(lote.fechaTuesteProgramada);
  const puedeDeclarar = dias <= 0 && lote.estado !== "borrador";

  return (
    <li className="rounded-md border border-linea bg-hueso p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-espresso">
            {lote.nombre || "Lote sin nombre"}
          </p>
          <p className="mt-0.5 text-sm text-tinta-suave">
            {cupoRestante(lote) === 0
              ? `Cupo completo · ${lote.cupoVendido} bolsas comprometidas`
              : `${lote.cupoVendido} de ${lote.cupoBolsas} bolsas vendidas`}
          </p>
        </div>
        <InsigniaEstado estado={lote.estado} />
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-linea pt-4">
        <div>
          <label
            htmlFor={`fecha-${lote.id}`}
            className="versalita block text-tostado"
          >
            Fecha programada
          </label>
          <input
            id={`fecha-${lote.id}`}
            type="date"
            value={valorFecha(lote.fechaTuesteProgramada)}
            onChange={(e) =>
              guardarLote(lote.id, {
                fechaTuesteProgramada: desdeValorFecha(e.target.value),
              })
            }
            className="cifra mt-1.5 min-h-12 rounded-md border border-linea-fuerte bg-crema px-3.5 py-3 text-base text-espresso transition-colors hover:border-cobre/50 focus:border-cobre focus:outline-none sm:text-sm"
          />
          <p className="mt-1.5 text-xs text-tinta-suave">
            {dias > 0
              ? `Faltan ${dias} ${dias === 1 ? "día" : "días"}`
              : dias === 0
                ? "Es hoy"
                : `Atrasado ${Math.abs(dias)} ${Math.abs(dias) === 1 ? "día" : "días"}`}
          </p>
        </div>

        <Boton
          tono="primario"
          disabled={!puedeDeclarar}
          onClick={() =>
            guardarLote(lote.id, {
              estado: "tostado",
              fechaTuesteDeclarada: hoyISO(),
            })
          }
        >
          Declarar tueste de hoy
        </Boton>
      </div>

      {!puedeDeclarar && (
        <p className="mt-3 text-xs text-tinta-suave">
          {lote.estado === "borrador"
            ? "Es un borrador: todavía no hay nada comprometido que tostar."
            : "Podrá declararlo el día del tueste."}
        </p>
      )}
    </li>
  );
}

function FilaTostado({ lote }: { lote: Lote }) {
  const { guardarLote } = usePanel();
  const declarada = lote.fechaTuesteDeclarada!;
  const dias = diasDesde(declarada);
  const frescura = estadoFrescura(lote);

  return (
    <li className="rounded-md border border-linea bg-hueso p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-espresso">
            {lote.nombre || "Lote sin nombre"}
          </p>
          <p className="mt-0.5 text-sm text-tinta-suave">
            Tostado el {fechaLarga(declarada)} · hace {dias}{" "}
            {dias === 1 ? "día" : "días"}
          </p>
        </div>
        <InsigniaFrescura lote={lote} />
      </div>

      {!frescura.vigente && (
        <p className="mt-3 text-xs leading-relaxed text-cobre">
          Este lote salió de la ventana de frescura: ya no se ofrece en la
          tienda aunque quede inventario. Es la promesa que sostiene el sitio.
        </p>
      )}

      {lote.estado === "tostado" && (
        <div className="mt-4 flex justify-end border-t border-linea pt-4">
          <Boton onClick={() => guardarLote(lote.id, { estado: "despachado" })}>
            Marcar como despachado
          </Boton>
        </div>
      )}
    </li>
  );
}
