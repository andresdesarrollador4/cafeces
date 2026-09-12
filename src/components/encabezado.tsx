"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logotipo } from "./marca";
import { useCarrito } from "./carrito/contexto";
import { UMBRAL_ENVIO_GRATIS, DIAS_FRESCURA_GRANO } from "@/lib/negocio";
import { pesos } from "@/lib/formato";

const ENLACES = [
  { href: "/cafes", texto: "Cafés" },
  { href: "/caficultores", texto: "Caficultores" },
  { href: "/calendario", texto: "Calendario de tostión" },
  { href: "/como-funciona", texto: "Cómo funciona" },
];

export function Encabezado() {
  const ruta = usePathname();
  const { unidades, listo } = useCarrito();
  const [abierto, setAbierto] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-linea bg-crema/95 backdrop-blur-sm">
      {/* Franja de promesa — las dos cosas que el modelo quiere en primer plano */}
      <div className="bg-espresso text-crema">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-center text-[0.7rem] tracking-wide">
          <span>
            Ningún café con más de {DIAS_FRESCURA_GRANO} días de tostado
          </span>
          <span aria-hidden="true" className="hidden text-crema/40 sm:inline">
            ·
          </span>
          <span className="hidden sm:inline">
            Envío gratis desde {pesos(UMBRAL_ENVIO_GRATIS)}
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link
          href="/"
          className="text-xl text-espresso sm:text-2xl"
          aria-label="CAFETEANDO — inicio"
        >
          <Logotipo />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {ENLACES.map((e) => {
            const activo = ruta.startsWith(e.href);
            return (
              <Link
                key={e.href}
                href={e.href}
                className={`relative py-1 text-sm transition-colors hover:text-cobre ${
                  activo ? "text-cobre" : "text-tostado"
                }`}
              >
                {e.texto}
                {activo && (
                  <span className="absolute -bottom-0.5 left-0 h-px w-full bg-cobre" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/para-caficultores"
            className="hidden rounded-md border border-linea-fuerte px-3.5 py-2 text-sm text-tostado transition-colors hover:border-cobre hover:text-cobre md:inline-block"
          >
            Soy caficultor
          </Link>

          <Link
            href="/carrito"
            className="relative rounded-md border border-linea-fuerte px-3.5 py-2 text-sm text-espresso transition-colors hover:border-cobre hover:text-cobre"
          >
            Carrito
            {listo && unidades > 0 && (
              <span className="cifra absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-cobre text-[0.65rem] font-semibold text-crema">
                {unidades}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-label="Abrir menú"
            className="rounded-md border border-linea-fuerte p-2.5 text-espresso lg:hidden"
          >
            <svg
              viewBox="0 0 20 20"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {abierto ? (
                <path d="M5 5l10 10M15 5L5 15" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h14" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {abierto && (
        <nav className="border-t border-linea bg-hueso lg:hidden">
          <div className="mx-auto max-w-6xl px-4 py-2">
            {[
              ...ENLACES,
              { href: "/para-caficultores", texto: "Soy caficultor" },
              { href: "/panel", texto: "Entrar al panel" },
            ].map((e) => (
              <Link
                key={e.href}
                href={e.href}
                onClick={() => setAbierto(false)}
                className="block border-b border-linea/60 py-3 text-sm text-tostado last:border-0"
              >
                {e.texto}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
