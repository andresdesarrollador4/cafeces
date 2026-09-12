"use client";

/**
 * Listado de los lotes del caficultor.
 *
 * Un lote es una cosecha concreta con su carta de cata, su cupo y su fecha de
 * tueste — no un producto de catálogo permanente. Por eso la fila muestra
 * estado y cupo antes que precio.
 */

import Link from "next/link";
import {
  cupoRestante,
  estaPublicado,
  pendientesDelCaficultor,
  porcentajeCupo,
  precioDesde,
  requisitosDelLote,
} from "@/lib/negocio";
import { fechaCorta, pesos, puntaje as fmtPuntaje } from "@/lib/formato";
import { InsigniaEstado } from "@/components/insignias";
import { rutaLote, tienePaginaPublica } from "@/lib/almacen-panel";
import { Contenido, TituloPanel } from "./cascaron";
import { Aviso } from "./campos";
import { usePanel } from "./sesion";

export function VistaCafes() {
  const { lotes } = usePanel();

  const ordenados = [...lotes].sort(
    (a, b) =>
      new Date(b.fechaTuesteProgramada).getTime() -
      new Date(a.fechaTuesteProgramada).getTime(),
  );

  return (
    <Contenido>
      <TituloPanel
        titulo="Mis cafés"
        descripcion="Cada lote es una cosecha con su propia carta de cata, su cupo y su fecha de tueste."
        accion={
          <Link
            href="/panel/cafes/nuevo"
            className="inline-flex min-h-12 items-center justify-center rounded-md bg-espresso px-5 text-sm text-crema transition-colors hover:bg-cobre"
          >
            Registrar un café
          </Link>
        }
      />

      {ordenados.length === 0 ? (
        <div className="mt-8">
          <Aviso>
            Todavía no tiene cafés registrados. Empiece por uno: con el nombre,
            la variedad y el proceso ya puede guardar el borrador.
          </Aviso>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {ordenados.map((lote) => {
            const falta = pendientesDelCaficultor(requisitosDelLote(lote));
            const enTienda = estaPublicado(lote);

            return (
              <li
                key={lote.id}
                className="rounded-lg border border-linea bg-crema p-5 transition-colors hover:border-linea-fuerte"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="titular text-xl leading-tight">
                      <Link
                        href={rutaLote(lote.id)}
                        className="transition-colors hover:text-cobre"
                      >
                        {lote.nombre || "Lote sin nombre"}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-tinta-suave">
                      {[lote.variedad, lote.proceso].filter(Boolean).join(" · ") ||
                        "Sin variedad ni proceso"}
                    </p>
                  </div>
                  <InsigniaEstado estado={lote.estado} />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-linea pt-4 sm:grid-cols-4">
                  <div>
                    <dt className="versalita text-tinta-suave">Puntaje</dt>
                    <dd className="cifra mt-1 text-espresso">
                      {lote.carta.puntaje > 0
                        ? `${fmtPuntaje(lote.carta.puntaje)} SCA`
                        : "Sin carta"}
                    </dd>
                  </div>
                  <div>
                    <dt className="versalita text-tinta-suave">Cupo</dt>
                    <dd className="cifra mt-1 text-espresso">
                      {lote.cupoVendido} / {lote.cupoBolsas}
                      <span className="ml-1 text-xs text-tinta-suave">
                        ({porcentajeCupo(lote)}%)
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="versalita text-tinta-suave">Tueste</dt>
                    <dd className="cifra mt-1 text-espresso">
                      {lote.fechaTuesteDeclarada
                        ? `Tostado ${fechaCorta(lote.fechaTuesteDeclarada)}`
                        : fechaCorta(lote.fechaTuesteProgramada)}
                    </dd>
                  </div>
                  <div>
                    <dt className="versalita text-tinta-suave">Desde</dt>
                    <dd className="cifra mt-1 text-espresso">
                      {pesos(precioDesde(lote))}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-linea pt-4">
                  <p className="text-xs text-tinta-suave">
                    {falta.length > 0
                      ? `Faltan ${falta.length} ${falta.length === 1 ? "dato" : "datos"} para poder enviarlo a verificación.`
                      : enTienda
                        ? `Publicado · quedan ${cupoRestante(lote)} bolsas`
                        : "Completo. Listo para el siguiente paso."}
                  </p>
                  <div className="flex w-full gap-2 sm:w-auto">
                    {enTienda && tienePaginaPublica(lote) && (
                      <Link
                        href={`/cafes/${lote.slug}`}
                        className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-linea-fuerte px-4 text-sm text-tostado transition-colors hover:border-cobre hover:text-cobre sm:flex-none"
                      >
                        Ver en la tienda
                      </Link>
                    )}
                    <Link
                      href={rutaLote(lote.id)}
                      className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-espresso px-5 text-sm text-crema transition-colors hover:bg-cobre sm:flex-none"
                    >
                      Editar
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Contenido>
  );
}
