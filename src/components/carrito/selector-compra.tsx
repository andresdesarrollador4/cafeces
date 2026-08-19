"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Lote, TipoMolienda } from "@/lib/tipos";
import { useCarrito } from "./contexto";
import {
  DIAS_FRESCURA_MOLIDO,
  cupoRestante,
  preventaAbierta,
  estadoFrescura,
} from "@/lib/negocio";
import { pesos, gramaje } from "@/lib/formato";

export function SelectorCompra({ lote }: { lote: Lote }) {
  const { agregar } = useCarrito();

  const tipos = useMemo(
    () =>
      Array.from(new Set(lote.presentaciones.map((p) => p.tipo))) as TipoMolienda[],
    [lote],
  );

  const [tipo, setTipo] = useState<TipoMolienda>(tipos[0]);
  const gramajes = useMemo(
    () =>
      lote.presentaciones
        .filter((p) => p.tipo === tipo)
        .map((p) => p.gramos)
        .sort((a, b) => a - b),
    [lote, tipo],
  );

  const [gramos, setGramos] = useState<number>(gramajes[0]);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  // Si al cambiar de tipo el gramaje deja de existir, se cae al primero válido
  const gramosValidos = gramajes.includes(gramos) ? gramos : gramajes[0];

  const presentacion = lote.presentaciones.find(
    (p) => p.tipo === tipo && p.gramos === gramosValidos,
  );

  const disponible =
    preventaAbierta(lote) ||
    (lote.estado === "tostado" && cupoRestante(lote) >= 0);
  const restan = cupoRestante(lote);
  const cerrado = lote.estado === "preventa_cerrada" || lote.estado === "despachado";
  const frescura = estadoFrescura(lote, tipo);

  function manejarAgregar() {
    if (!presentacion) return;
    agregar({ loteSlug: lote.slug, tipo, gramos: gramosValidos, cantidad });
    setAgregado(true);
    window.setTimeout(() => setAgregado(false), 2600);
  }

  return (
    <div className="rounded-lg border border-linea bg-crema p-6">
      {/* Molienda */}
      <fieldset>
        <legend className="versalita text-tinta-suave">Presentación</legend>
        <div className="mt-2.5 flex gap-2">
          {tipos.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTipo(t);
                setAgregado(false);
              }}
              aria-pressed={tipo === t}
              className={`flex-1 rounded-md border px-4 py-2.5 text-sm transition-colors ${
                tipo === t
                  ? "border-espresso bg-espresso text-crema"
                  : "border-linea-fuerte text-tostado hover:border-cobre hover:text-cobre"
              }`}
            >
              {t === "grano" ? "En grano" : "Molido"}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Advertencia del molido — sección 6.4 del modelo de negocio */}
      {tipo === "molido" && (
        <p className="mt-3 rounded-md border border-oro/30 bg-oro-claro px-3.5 py-3 text-xs leading-relaxed text-oro">
          <strong className="font-semibold">Se muele al despachar, nunca antes.</strong>{" "}
          Aun así, el molido pierde aroma en días y no en semanas: recomendamos
          consumirlo dentro de los {DIAS_FRESCURA_MOLIDO} días siguientes. El
          grano conserva su aroma mucho más tiempo. Molienda media, apta para la
          mayoría de métodos caseros.
        </p>
      )}

      {/* Gramaje */}
      <fieldset className="mt-5">
        <legend className="versalita text-tinta-suave">Cantidad por bolsa</legend>
        <div className="mt-2.5 flex gap-2">
          {gramajes.map((g) => {
            const p = lote.presentaciones.find(
              (x) => x.tipo === tipo && x.gramos === g,
            );
            return (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGramos(g);
                  setAgregado(false);
                }}
                aria-pressed={gramosValidos === g}
                className={`flex-1 rounded-md border px-4 py-3 text-left transition-colors ${
                  gramosValidos === g
                    ? "border-cobre bg-crema ring-1 ring-cobre"
                    : "border-linea-fuerte hover:border-cobre"
                }`}
              >
                <span className="block text-sm font-medium text-espresso">
                  {gramaje(g)}
                </span>
                <span className="cifra block text-xs text-tinta-suave">
                  {p ? pesos(p.precio) : "—"}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Precio y cantidad */}
      <div className="mt-6 flex items-end justify-between gap-4 border-t border-linea pt-5">
        <div>
          <p className="versalita text-tinta-suave">Precio</p>
          <p className="cifra titular mt-1 text-3xl">
            {presentacion ? pesos(presentacion.precio) : "—"}
          </p>
        </div>

        <div className="flex items-center rounded-md border border-linea-fuerte">
          <button
            type="button"
            onClick={() => setCantidad((c) => Math.max(1, c - 1))}
            className="px-3.5 py-2.5 text-tostado transition-colors hover:text-cobre disabled:opacity-40"
            disabled={cantidad <= 1}
            aria-label="Quitar una bolsa"
          >
            −
          </button>
          <span className="cifra w-9 text-center text-sm" aria-live="polite">
            {cantidad}
          </span>
          <button
            type="button"
            onClick={() => setCantidad((c) => c + 1)}
            className="px-3.5 py-2.5 text-tostado transition-colors hover:text-cobre"
            aria-label="Agregar una bolsa"
          >
            +
          </button>
        </div>
      </div>

      {/* Acción */}
      {cerrado ? (
        <div className="mt-5">
          <p className="rounded-md bg-pergamino px-4 py-3.5 text-center text-sm text-tostado">
            La preventa de este lote está cerrada.
          </p>
          <Link
            href="/calendario"
            className="mt-3 block text-center text-sm text-cobre underline underline-offset-4"
          >
            Ver los próximos tuestes
          </Link>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={manejarAgregar}
            disabled={!disponible || !presentacion}
            className={`mt-5 w-full rounded-md px-6 py-4 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              agregado
                ? "bg-verde text-crema"
                : "bg-espresso text-crema hover:bg-cobre"
            }`}
          >
            {agregado
              ? "Agregado al carrito ✓"
              : preventaAbierta(lote)
                ? "Reservar en preventa"
                : "Agregar al carrito"}
          </button>

          {agregado && (
            <Link
              href="/carrito"
              className="mt-3 block text-center text-sm text-cobre underline underline-offset-4"
            >
              Ir al carrito
            </Link>
          )}
        </>
      )}

      {/* Qué esperar */}
      <dl className="mt-6 space-y-2.5 border-t border-linea pt-5 text-xs">
        <div className="flex justify-between gap-4">
          <dt className="text-tinta-suave">Estado</dt>
          <dd className="text-right text-tostado">{frescura.etiqueta}</dd>
        </div>
        {preventaAbierta(lote) && (
          <div className="flex justify-between gap-4">
            <dt className="text-tinta-suave">Cupo disponible</dt>
            <dd className="cifra text-right text-tostado">
              {restan} de {lote.cupoBolsas} bolsas
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-tinta-suave">Entrega estimada</dt>
          <dd className="text-right text-tostado">
            {preventaAbierta(lote) ? "8 a 12 días" : "3 a 5 días hábiles"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
