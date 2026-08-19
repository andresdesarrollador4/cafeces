"use client";

import Link from "next/link";
import { useCarrito } from "@/components/carrito/contexto";
import { MarcadorFoto } from "@/components/marcador-foto";
import { InsigniaFrescura } from "@/components/insignias";
import { caficultorPorId } from "@/lib/datos";
import {
  UMBRAL_ENVIO_GRATIS,
  APORTE_PLATAFORMA_ENVIO,
  progresoEnvioGratis,
  preventaAbierta,
} from "@/lib/negocio";
import { pesos, gramaje, fechaLarga } from "@/lib/formato";
import type { LineaCarrito } from "@/components/carrito/contexto";

function Linea({ linea }: { linea: LineaCarrito }) {
  const { cambiarCantidad, quitar } = useCarrito();
  const { lote, presentacion } = linea;
  const item = {
    loteSlug: linea.loteSlug,
    tipo: linea.tipo,
    gramos: linea.gramos,
    cantidad: linea.cantidad,
  };

  return (
    <div className="flex gap-5 border-b border-linea py-6 last:border-0">
      <Link href={`/cafes/${lote.slug}`} className="shrink-0">
        <MarcadorFoto
          semilla={lote.slug}
          etiqueta={caficultorPorId(lote.caficultorId)?.iniciales ?? "CF"}
          className="size-24 rounded-md sm:size-28"
        />
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3 className="titular text-xl leading-tight">
            <Link href={`/cafes/${lote.slug}`} className="hover:text-cobre">
              {lote.nombre}
            </Link>
          </h3>
          <p className="cifra text-lg text-espresso">{pesos(linea.importe)}</p>
        </div>

        <p className="mt-1 text-sm text-tinta-suave">
          {linea.tipo === "grano" ? "En grano" : "Molido medio"} ·{" "}
          {gramaje(linea.gramos)} · {pesos(presentacion.precio)} c/u
        </p>

        <div className="mt-2">
          <InsigniaFrescura lote={lote} tipo={linea.tipo} />
        </div>

        {preventaAbierta(lote) && (
          <p className="mt-2 text-xs text-cobre">
            En preventa · se tuesta el {fechaLarga(lote.fechaTuesteProgramada)}
          </p>
        )}

        <div className="mt-auto flex items-center gap-4 pt-4">
          <div className="flex items-center rounded-md border border-linea-fuerte">
            <button
              type="button"
              onClick={() => cambiarCantidad(item, linea.cantidad - 1)}
              className="px-3 py-1.5 text-tostado hover:text-cobre"
              aria-label={`Quitar una bolsa de ${lote.nombre}`}
            >
              −
            </button>
            <span className="cifra w-8 text-center text-sm">
              {linea.cantidad}
            </span>
            <button
              type="button"
              onClick={() => cambiarCantidad(item, linea.cantidad + 1)}
              className="px-3 py-1.5 text-tostado hover:text-cobre"
              aria-label={`Agregar una bolsa de ${lote.nombre}`}
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => quitar(item)}
            className="text-sm text-tinta-suave underline underline-offset-4 hover:text-cobre"
          >
            Quitar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Carrito() {
  const { lineas, resumen, unidades, listo, vaciar } = useCarrito();

  // Agrupado por caficultor: cada productor despacha su propio café
  const porCaficultor = lineas.reduce<Record<string, LineaCarrito[]>>(
    (acc, l) => {
      (acc[l.lote.caficultorId] ??= []).push(l);
      return acc;
    },
    {},
  );

  if (!listo) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24">
        <p className="text-tinta-suave">Cargando el carrito…</p>
      </div>
    );
  }

  if (lineas.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="titular text-[clamp(2rem,4.5vw,3rem)]">
          Su carrito está vacío
        </h1>
        <p className="mt-4 text-lg text-tostado">
          Todos los cafés del catálogo se tuestan bajo pedido. Escoja uno y
          reserve su bolsa antes de que se cierre el cupo.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/cafes"
            className="rounded-md bg-espresso px-6 py-3.5 text-crema transition-colors hover:bg-cobre"
          >
            Ver el catálogo
          </Link>
          <Link
            href="/calendario"
            className="rounded-md border border-linea-fuerte px-6 py-3.5 text-tostado transition-colors hover:border-cobre hover:text-cobre"
          >
            Próximos tuestes
          </Link>
        </div>
      </div>
    );
  }

  const progreso = progresoEnvioGratis(resumen.subtotal);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titular text-[clamp(2rem,4.5vw,3rem)]">Su carrito</h1>
          <p className="mt-2 text-tostado">
            <span className="cifra">{unidades}</span>{" "}
            {unidades === 1 ? "bolsa" : "bolsas"} de{" "}
            <span className="cifra">{Object.keys(porCaficultor).length}</span>{" "}
            {Object.keys(porCaficultor).length === 1 ? "finca" : "fincas"}
          </p>
        </div>
        <button
          type="button"
          onClick={vaciar}
          className="text-sm text-tinta-suave underline underline-offset-4 hover:text-cobre"
        >
          Vaciar carrito
        </button>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_360px]">
        {/* Líneas */}
        <div>
          {Object.entries(porCaficultor).map(([caficultorId, grupo]) => {
            const caficultor = caficultorPorId(caficultorId);
            return (
              <section key={caficultorId} className="mb-10 last:mb-0">
                {caficultor && (
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-linea-fuerte pb-2.5">
                    <h2 className="versalita text-tostado">
                      {caficultor.finca} · {caficultor.municipio}
                    </h2>
                    <Link
                      href={`/caficultores/${caficultor.slug}`}
                      className="text-xs text-cobre underline underline-offset-4"
                    >
                      Ver el perfil
                    </Link>
                  </div>
                )}
                {grupo.map((l) => (
                  <Linea key={`${l.loteSlug}-${l.tipo}-${l.gramos}`} linea={l} />
                ))}
              </section>
            );
          })}

          {Object.keys(porCaficultor).length > 1 && (
            <p className="rounded-md border border-dashed border-linea-fuerte bg-hueso px-4 py-3.5 text-sm leading-relaxed text-tinta-suave">
              Su pedido incluye café de varias fincas. Cada caficultor tuesta y
              despacha el suyo, así que los paquetes pueden llegar en fechas
              distintas — cada uno recién tostado.
            </p>
          )}
        </div>

        {/* Resumen */}
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-lg border border-linea bg-hueso p-6">
            <h2 className="titular text-xl">Resumen</h2>

            {/* Progreso hacia el envío gratis — sección 6.6 */}
            <div className="mt-5">
              {resumen.gratis ? (
                <p className="rounded-md bg-verde-claro px-3.5 py-3 text-sm text-verde">
                  <strong className="font-semibold">Envío gratis.</strong> Su
                  pedido supera {pesos(UMBRAL_ENVIO_GRATIS)}.
                </p>
              ) : (
                <>
                  <p className="text-sm text-tostado">
                    Le faltan{" "}
                    <span className="cifra font-medium text-espresso">
                      {pesos(resumen.faltante)}
                    </span>{" "}
                    para el envío gratis
                  </p>
                  <div
                    className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-pergamino"
                    role="progressbar"
                    aria-valuenow={progreso}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-cobre transition-[width] duration-500"
                      style={{ width: `${progreso}%` }}
                    />
                  </div>
                  <Link
                    href="/cafes?orden=precio-asc"
                    className="mt-2.5 inline-block text-xs text-cobre underline underline-offset-4"
                  >
                    Ver bolsas de 250 g para completar
                  </Link>
                </>
              )}
            </div>

            <dl className="mt-6 space-y-3 border-t border-linea pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-tinta-suave">Subtotal</dt>
                <dd className="cifra text-espresso">{pesos(resumen.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-tinta-suave">Envío</dt>
                <dd className="cifra text-espresso">
                  {resumen.gratis ? (
                    <span className="text-verde">Gratis</span>
                  ) : (
                    pesos(resumen.envio)
                  )}
                </dd>
              </div>
              <div className="flex justify-between border-t border-linea pt-3">
                <dt className="titular text-lg">Total</dt>
                <dd className="cifra titular text-lg">{pesos(resumen.total)}</dd>
              </div>
            </dl>

            <Link
              href="/checkout"
              className="mt-6 block rounded-md bg-espresso px-6 py-4 text-center text-crema transition-colors hover:bg-cobre"
            >
              Continuar al pago
            </Link>

            <Link
              href="/cafes"
              className="mt-3 block text-center text-sm text-cobre underline underline-offset-4"
            >
              Seguir viendo cafés
            </Link>
          </div>

          <div className="mt-5 space-y-3 text-xs leading-relaxed text-tinta-suave">
            <p>
              En pedidos sobre {pesos(UMBRAL_ENVIO_GRATIS)} la plataforma aporta
              hasta {pesos(APORTE_PLATAFORMA_ENVIO)} del costo de despacho.
            </p>
            <p>
              Los cafés en preventa se despachan después de la fecha de tueste
              anunciada. Los ya tostados salen en 1 día hábil.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
