"use client";

/**
 * El paso siguiente de un lote.
 *
 * El camino es siempre el mismo: borrador → verificación → preventa → tueste
 * declarado → despacho. Aquí solo se muestran las transiciones disponibles
 * desde el estado actual, con el motivo cuando alguna todavía no se puede.
 *
 * La única transición que no es del caficultor es la verificación de la carta.
 * En la Fase 0 no hay panel de administración, así que se deja a la vista y
 * marcada como lo que es, para poder recorrer el flujo completo en la maqueta.
 */

import type { Lote } from "@/lib/tipos";
import {
  estaPublicado,
  nombreEstado,
  transicionesDeLote,
  type Transicion,
} from "@/lib/negocio";
import { hoyISO } from "@/lib/formato";
import { Boton } from "./campos";

/**
 * Qué cambia en el lote al tomar cada paso.
 *
 * Se exporta porque el tablero también deja declarar el tueste, y las dos
 * pantallas tienen que escribir exactamente lo mismo.
 */
export function parcheDe(lote: Lote, destino: Lote["estado"]): Partial<Lote> {
  switch (destino) {
    case "verificado":
      return {
        estado: "verificado",
        carta: {
          ...lote.carta,
          verificadoPor: "Equipo CAFETEANDO",
          verificadoEn: hoyISO(),
        },
      };
    case "tostado":
      // La frescura se calcula desde esta fecha, y por eso se declara desde el
      // sistema el día del tueste y no se escribe a mano.
      return { estado: "tostado", fechaTuesteDeclarada: hoyISO() };
    default:
      return { estado: destino };
  }
}

export function CajaEstado({
  lote,
  alAplicar,
}: {
  lote: Lote;
  alAplicar: (parche: Partial<Lote>) => void;
}) {
  const pasos = transicionesDeLote(lote);
  const visible = estaPublicado(lote);

  return (
    <section className="rounded-lg border border-linea bg-crema">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-linea px-5 py-4 sm:px-6">
        <div>
          <p className="versalita text-tinta-suave">Estado del lote</p>
          <h2 className="titular mt-1 text-lg leading-tight">
            {nombreEstado(lote.estado)}
          </h2>
        </div>
        <p
          className={`versalita rounded-full px-2.5 py-1 ${
            visible ? "bg-verde text-crema" : "bg-pergamino text-tinta-suave"
          }`}
        >
          {visible ? "Visible en la tienda" : "No se ve en la tienda"}
        </p>
      </header>

      <div className="px-5 py-5 sm:px-6">
        {pasos.length === 0 ? (
          <p className="text-sm text-tinta-suave">
            Este lote terminó su recorrido. Para la siguiente cosecha, registre
            un lote nuevo.
          </p>
        ) : (
          <ul className="space-y-4">
            {pasos.map((paso) => (
              <Paso
                key={paso.destino}
                paso={paso}
                alTomar={() => alAplicar(parcheDe(lote, paso.destino))}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Paso({ paso, alTomar }: { paso: Transicion; alTomar: () => void }) {
  const dePlataforma = paso.responsable === "plataforma";

  return (
    <li className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 max-w-xl">
        <p className="text-sm text-espresso">
          {paso.accion}
          {dePlataforma && (
            <span className="versalita ml-2 rounded-full border border-linea-fuerte bg-hueso px-2 py-0.5 align-middle text-tinta-suave">
              lo hace CAFETEANDO
            </span>
          )}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-tinta-suave">
          {paso.descripcion}
          {!paso.habilitada && paso.motivo && (
            <span className="mt-1 block text-cobre">{paso.motivo}</span>
          )}
          {dePlataforma && (
            <span className="mt-1 block">
              En la maqueta el botón está a la vista para poder recorrer el
              flujo completo.
            </span>
          )}
        </p>
      </div>

      <Boton
        tono={dePlataforma ? "secundario" : "primario"}
        className="shrink-0"
        disabled={!paso.habilitada}
        onClick={alTomar}
      >
        {paso.accion}
      </Boton>
    </li>
  );
}
