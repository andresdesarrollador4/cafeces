"use client";

import Link from "next/link";
import { useCarrito } from "@/components/carrito/contexto";
import { caficultorPorId } from "@/lib/datos";
import { pesos, gramaje, fechaLarga } from "@/lib/formato";
import { preventaAbierta, UMBRAL_ENVIO_GRATIS } from "@/lib/negocio";

const METODOS = [
  { id: "pse", nombre: "PSE", detalle: "Débito desde su banco" },
  { id: "nequi", nombre: "Nequi", detalle: "Pago desde la app" },
  { id: "bancolombia", nombre: "Botón Bancolombia", detalle: "Cuenta o ahorros" },
  { id: "tarjeta", nombre: "Tarjeta", detalle: "Débito o crédito" },
];

function Campo({
  etiqueta,
  marcador,
  ancho = "completo",
  tipo = "text",
}: {
  etiqueta: string;
  marcador: string;
  ancho?: "completo" | "medio";
  tipo?: string;
}) {
  return (
    <label className={ancho === "medio" ? "sm:col-span-1" : "sm:col-span-2"}>
      <span className="versalita text-tinta-suave">{etiqueta}</span>
      <input
        type={tipo}
        placeholder={marcador}
        disabled
        className="mt-1.5 w-full rounded-md border border-linea-fuerte bg-crema px-4 py-3 text-sm text-espresso placeholder:text-tinta-suave/60 disabled:cursor-not-allowed"
      />
    </label>
  );
}

export default function Checkout() {
  const { lineas, resumen, listo } = useCarrito();

  if (!listo) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24">
        <p className="text-tinta-suave">Cargando…</p>
      </div>
    );
  }

  if (lineas.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="titular text-3xl">No hay nada por pagar</h1>
        <p className="mt-4 text-tostado">
          Agregue un café al carrito para continuar.
        </p>
        <Link
          href="/cafes"
          className="mt-8 inline-block rounded-md bg-espresso px-6 py-3.5 text-crema hover:bg-cobre"
        >
          Ver el catálogo
        </Link>
      </div>
    );
  }

  const enPreventa = lineas.filter((l) => preventaAbierta(l.lote));

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <nav aria-label="Ruta" className="text-sm text-tinta-suave">
        <Link href="/carrito" className="hover:text-cobre">
          Carrito
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-espresso">Pago</span>
      </nav>

      <h1 className="titular mt-4 text-[clamp(2rem,4.5vw,3rem)]">
        Finalizar el pedido
      </h1>

      {/* Aviso de maqueta — no se recoge ningún dato real */}
      <div className="mt-6 rounded-lg border border-oro/35 bg-oro-claro px-5 py-4">
        <p className="versalita text-oro">Maqueta visual — Fase 0</p>
        <p className="mt-1.5 text-sm leading-relaxed text-tostado">
          Esta pantalla es solo el diseño del checkout. Los campos están
          inhabilitados, no se envía ni se guarda ningún dato, y no hay pasarela
          conectada. La selección de pasarela es una decisión pendiente del
          modelo de negocio — el criterio es el costo fijo por transacción.
        </p>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        {/* Formulario */}
        <div className="space-y-12">
          <section>
            <h2 className="titular text-2xl">Datos de contacto</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Campo etiqueta="Nombre" marcador="Nombre" ancho="medio" />
              <Campo etiqueta="Apellido" marcador="Apellido" ancho="medio" />
              <Campo
                etiqueta="Correo electrónico"
                marcador="correo@ejemplo.com"
                tipo="email"
              />
              <Campo
                etiqueta="Teléfono / WhatsApp"
                marcador="300 000 0000"
                tipo="tel"
              />
            </div>
          </section>

          <section>
            <h2 className="titular text-2xl">Dirección de entrega</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Campo etiqueta="Departamento" marcador="Seleccione" ancho="medio" />
              <Campo etiqueta="Ciudad" marcador="Seleccione" ancho="medio" />
              <Campo etiqueta="Dirección" marcador="Calle 00 # 00 - 00" />
              <Campo
                etiqueta="Detalles"
                marcador="Apartamento, torre, punto de referencia"
              />
            </div>
          </section>

          <section>
            <h2 className="titular text-2xl">Medio de pago</h2>
            <p className="mt-2 text-sm text-tinta-suave">
              PSE y Nequi son requisito no negociable del canal en Colombia.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {METODOS.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3.5 rounded-md border border-linea-fuerte bg-crema px-4 py-3.5 opacity-70"
                >
                  <span className="size-4 shrink-0 rounded-full border border-linea-fuerte" />
                  <span>
                    <span className="block text-sm font-medium text-espresso">
                      {m.nombre}
                    </span>
                    <span className="block text-xs text-tinta-suave">
                      {m.detalle}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="titular text-2xl">Antes de confirmar</h2>
            <div className="mt-5 space-y-4">
              {enPreventa.length > 0 && (
                <div className="rounded-md border border-cobre/30 bg-crema px-5 py-4">
                  <p className="versalita text-cobre">
                    Su pedido incluye café en preventa
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-tostado">
                    {enPreventa.map((l) => (
                      <li key={`${l.loteSlug}-${l.tipo}-${l.gramos}`}>
                        <span className="font-medium">{l.lote.nombre}</span> se
                        tuesta el{" "}
                        {fechaLarga(l.lote.fechaTuesteProgramada)} y se despacha
                        al día siguiente.
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-relaxed text-tinta-suave">
                    El café no existe todavía: se tuesta la cantidad exacta que
                    se vendió. Por eso llega recién tostado y por eso la entrega
                    demora entre 8 y 12 días.
                  </p>
                </div>
              )}

              {[
                "Autorizo el tratamiento de mis datos personales conforme a la política de privacidad.",
                "Entiendo que el café en preventa se tuesta después de la compra y acepto los tiempos de entrega.",
              ].map((texto) => (
                <label
                  key={texto}
                  className="flex items-start gap-3 text-sm leading-relaxed text-tostado"
                >
                  <input
                    type="checkbox"
                    disabled
                    className="mt-0.5 size-4 shrink-0 accent-cobre"
                  />
                  <span>{texto}</span>
                </label>
              ))}
            </div>

            <p className="mt-5 rounded-md border border-dashed border-linea-fuerte px-4 py-3 text-xs leading-relaxed text-tinta-suave">
              <strong className="font-semibold text-tostado">
                Pendiente legal:
              </strong>{" "}
              el derecho de retracto de 5 días hábiles del Estatuto del
              Consumidor debe resolverse para producto tostado bajo pedido antes
              de abrir ventas reales.
            </p>
          </section>
        </div>

        {/* Resumen */}
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-lg border border-linea bg-hueso p-6">
            <h2 className="titular text-xl">Su pedido</h2>

            <ul className="mt-5 space-y-4 border-b border-linea pb-5">
              {lineas.map((l) => {
                const caficultor = caficultorPorId(l.lote.caficultorId);
                return (
                  <li
                    key={`${l.loteSlug}-${l.tipo}-${l.gramos}`}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <span>
                      <span className="block text-espresso">
                        {l.cantidad} × {l.lote.nombre}
                      </span>
                      <span className="block text-xs text-tinta-suave">
                        {l.tipo === "grano" ? "En grano" : "Molido"} ·{" "}
                        {gramaje(l.gramos)}
                        {caficultor && ` · ${caficultor.finca}`}
                      </span>
                    </span>
                    <span className="cifra shrink-0 text-espresso">
                      {pesos(l.importe)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-5 space-y-3 text-sm">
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

            {!resumen.gratis && (
              <p className="mt-4 text-xs text-tinta-suave">
                Agregue {pesos(resumen.faltante)} más y el envío queda gratis
                (desde {pesos(UMBRAL_ENVIO_GRATIS)}).
              </p>
            )}

            <button
              type="button"
              disabled
              className="mt-6 w-full cursor-not-allowed rounded-md bg-espresso/40 px-6 py-4 text-center text-crema"
            >
              Pagar {pesos(resumen.total)}
            </button>

            <p className="mt-3 text-center text-xs text-tinta-suave">
              Inhabilitado — sin pasarela conectada en la Fase 0
            </p>

            <Link
              href="/carrito"
              className="mt-4 block text-center text-sm text-cobre underline underline-offset-4"
            >
              Volver al carrito
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
