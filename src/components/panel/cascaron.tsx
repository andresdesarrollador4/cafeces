"use client";

/**
 * Cáscara del panel: navegación, barra superior y guardia de sesión.
 *
 * La navegación cambia de forma según la pantalla, y no por estética:
 *
 * - **En el teléfono, barra inferior fija.** Antes las cinco secciones vivían
 *   detrás de un botón de hamburguesa. Para un caficultor que no es digital eso
 *   equivale a que no existan: lo que no se ve no se busca. Con la barra
 *   inferior, las cinco están siempre a la vista y al alcance del pulgar.
 * - **En pantalla ancha, menú lateral.** Ahí sí hay espacio de sobra y el menú
 *   permanente es lo que se espera de un panel de trabajo.
 *
 * Es el mismo componente para el sitio web y para el APK: no hay dos panels.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Logotipo } from "@/components/marca";
import {
  pendientesDelCaficultor,
  preventaAbierta,
  requisitosDelLote,
  requisitosDelPerfil,
} from "@/lib/negocio";
import { usePanel } from "./sesion";

/**
 * Las cinco secciones, en orden de cuánto se usan.
 *
 * `corto` es el rótulo de la barra inferior: ahí solo caben una o dos palabras,
 * y una palabra que se lee de un vistazo sirve más que un nombre completo que
 * se corta con puntos suspensivos.
 */
const MENU = [
  {
    href: "/panel",
    texto: "Tablero",
    corto: "Hoy",
    descripcion: "Lo que pasa hoy con sus cafés",
    icono: "M3 10.5 10 4l7 6.5M5 9.5V16h10V9.5",
  },
  {
    href: "/panel/cafes",
    texto: "Mis cafés",
    corto: "Cafés",
    descripcion: "Lotes, carta de cata, precios y cupo",
    icono: "M5 4h8a3 3 0 0 1 0 6h-1M5 4v8a4 4 0 0 0 4 4a4 4 0 0 0 4-4v-2M4 18h12",
  },
  {
    href: "/panel/tueste",
    texto: "Calendario de tostión",
    corto: "Tueste",
    descripcion: "Programar la fecha y declarar el tueste",
    icono: "M4 5h12v11H4zM4 8h12M7 3v3M13 3v3",
  },
  {
    href: "/panel/publicar",
    texto: "Cómo se publica",
    corto: "Publicar",
    descripcion: "Qué falta para salir en la tienda",
    icono: "M10 3v10M6.5 9.5 10 13l3.5-3.5M4 16h12",
  },
  {
    href: "/panel/perfil",
    texto: "Mi perfil y mi finca",
    corto: "Mi finca",
    descripcion: "Su historia, su ubicación y sus variedades",
    icono: "M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 17c0-3 2.7-4.5 6-4.5s6 1.5 6 4.5",
  },
] as const;

function esRutaActiva(ruta: string, href: string): boolean {
  return href === "/panel" ? ruta === "/panel" : ruta.startsWith(href);
}

function Icono({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export function CascaronPanel({ children }: { children: React.ReactNode }) {
  const { listo, caficultor, lotes } = usePanel();
  const ruta = usePathname();
  const router = useRouter();

  // Sin sesión no hay a quién mostrarle datos. No es seguridad: de eso se
  // encargan las políticas RLS de la base.
  useEffect(() => {
    if (listo && !caficultor) router.replace("/panel/ingresar");
  }, [listo, caficultor, router]);

  if (!listo || !caficultor) {
    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <p className="text-sm text-tinta-suave">Abriendo su panel…</p>
      </div>
    );
  }

  const pendientesPerfil = pendientesDelCaficultor(
    requisitosDelPerfil(caficultor),
  ).length;
  const pendientesLotes = lotes.filter(
    (l) => pendientesDelCaficultor(requisitosDelLote(l)).length > 0,
  ).length;

  const contadores: Record<string, number> = {
    "/panel/perfil": pendientesPerfil,
    "/panel/cafes": pendientesLotes,
    "/panel/tueste": lotes.filter(preventaAbierta).length,
    "/panel/publicar": pendientesPerfil + pendientesLotes,
  };

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <BarraSuperiorMovil finca={caficultor.finca} />
      <MenuLateral ruta={ruta} contadores={contadores} />

      {/* El relleno inferior deja libre el alto de la barra de navegación,
          para que el último control de cada vista no quede debajo de ella. */}
      <div className="min-w-0 flex-1 pb-24 lg:pb-0">{children}</div>

      <BarraInferior ruta={ruta} contadores={contadores} />
    </div>
  );
}

/* -------------------------------------------------------------------------
   Teléfono
   ------------------------------------------------------------------------- */

/**
 * Barra superior del teléfono: dónde está parado y si lo suyo ya se guardó.
 *
 * No lleva navegación —de eso se encarga la barra de abajo— así que se queda
 * con lo único que hace falta arriba: la finca, para saber con qué cuenta entró,
 * y el estado de sincronización, que tiene que estar visible en todas las
 * pantallas y no enterrado en un menú.
 */
function BarraSuperiorMovil({ finca }: { finca: string }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-linea bg-crema/95 px-4 py-3 backdrop-blur-sm lg:hidden">
      <Link href="/panel" className="flex min-w-0 items-center gap-2.5">
        <span className="text-base text-espresso">
          <Logotipo />
        </span>
        <span className="min-w-0 truncate border-l border-linea pl-2.5 text-xs text-tinta-suave">
          {finca}
        </span>
      </Link>
      <PastillaSincronizacion />
    </header>
  );
}

/**
 * Barra inferior de navegación.
 *
 * Cinco destinos es el máximo que cabe sin que los rótulos se corten en una
 * pantalla de 360 px, y da la casualidad de que el panel tiene exactamente
 * cinco secciones. Cada destino ocupa todo el alto de la barra para que el área
 * tocable sea generosa, no solo el ícono.
 */
function BarraInferior({
  ruta,
  contadores,
}: {
  ruta: string;
  contadores: Record<string, number>;
}) {
  return (
    <nav
      aria-label="Secciones del panel"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-linea bg-crema/97 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
    >
      <ul className="flex">
        {MENU.map((item) => {
          const activo = esRutaActiva(ruta, item.href);
          const contador = contadores[item.href] ?? 0;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={activo ? "page" : undefined}
                className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 transition-colors ${
                  activo ? "text-cobre" : "text-tinta-suave"
                }`}
              >
                <span className="relative">
                  <Icono d={item.icono} className="size-6" />
                  {contador > 0 && (
                    <span
                      aria-hidden="true"
                      className="cifra absolute -top-1.5 -right-2 grid min-w-4 place-items-center rounded-full bg-cobre px-1 text-[0.6rem] font-semibold text-crema"
                    >
                      {contador}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[0.7rem] leading-none ${activo ? "font-semibold" : ""}`}
                >
                  {item.corto}
                </span>
                {/* Subrayado del activo: el color solo no basta para quien
                    distingue mal los tonos cálidos entre sí. */}
                {activo && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-cobre"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* -------------------------------------------------------------------------
   Escritorio
   ------------------------------------------------------------------------- */

function MenuLateral({
  ruta,
  contadores,
}: {
  ruta: string;
  contadores: Record<string, number>;
}) {
  const { caficultor, salir } = usePanel();
  if (!caficultor) return null;

  return (
    <nav
      className="hidden shrink-0 border-linea bg-hueso lg:sticky lg:top-0 lg:block lg:h-dvh lg:w-72 lg:border-r xl:w-80"
      aria-label="Secciones del panel"
    >
      <div className="flex h-full flex-col">
        <div className="border-b border-linea px-5 py-5">
          <Link href="/panel" className="text-xl text-espresso">
            <Logotipo />
          </Link>
          <p className="versalita mt-2 text-tinta-suave">
            Panel del caficultor
          </p>
        </div>

        <div className="flex items-center gap-3 border-b border-linea px-5 py-4">
          <span
            aria-hidden="true"
            className="titular grid size-11 shrink-0 place-items-center rounded-full bg-espresso text-sm tracking-wide text-crema"
          >
            {caficultor.iniciales}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-espresso">
              {caficultor.nombre}
            </p>
            <p className="truncate text-xs text-tinta-suave">
              {caficultor.finca} · {caficultor.municipio}
            </p>
          </div>
        </div>

        <ul className="flex-1 space-y-1 px-3 py-4">
          {MENU.map((item) => {
            const activo = esRutaActiva(ruta, item.href);
            const contador = contadores[item.href] ?? 0;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={activo ? "page" : undefined}
                  className={`flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors ${
                    activo
                      ? "bg-crema text-espresso shadow-[inset_0_0_0_1px_var(--color-linea-fuerte)]"
                      : "text-tostado hover:bg-crema/60 hover:text-cobre"
                  }`}
                >
                  <Icono
                    d={item.icono}
                    className={`mt-0.5 size-4 shrink-0 ${activo ? "text-cobre" : "text-tinta-suave"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm">{item.texto}</span>
                      {contador > 0 && (
                        <span className="cifra shrink-0 rounded-full bg-cobre px-1.5 py-0.5 text-[0.65rem] font-semibold text-crema">
                          {contador}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs text-tinta-suave">
                      {item.descripcion}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="space-y-1 border-t border-linea px-3 py-3">
          <Link
            href="/"
            className="block rounded-md px-3 py-2 text-sm text-tostado transition-colors hover:bg-crema/60 hover:text-cobre"
          >
            Ver el sitio como comprador
          </Link>
          <button
            type="button"
            onClick={() => void salir()}
            className="block w-full rounded-md px-3 py-2 text-left text-sm text-tinta-suave transition-colors hover:bg-crema/60 hover:text-cobre"
          >
            Salir del panel
          </button>

          <div className="px-3 pt-3">
            <EstadoDeSincronizacion />
          </div>
        </div>
      </div>
    </nav>
  );
}

/* -------------------------------------------------------------------------
   Sincronización
   ------------------------------------------------------------------------- */

/**
 * Versión corta para la barra superior del teléfono.
 *
 * Solo aparece cuando hay algo que decir. Un cartel permanente de «todo bien»
 * se vuelve invisible a los dos días y le quita sitio al nombre de la finca.
 */
function PastillaSincronizacion() {
  const { conectado, pendientes, sincronizando, error } = usePanel();

  if (!conectado) {
    return (
      <span className="shrink-0 text-[0.7rem] text-tinta-suave">
        Sin conectar
      </span>
    );
  }
  if (sincronizando) {
    return (
      <span className="shrink-0 text-xs text-tinta-suave">Guardando…</span>
    );
  }
  if (pendientes > 0) {
    return (
      <span className="versalita shrink-0 rounded-full bg-oro-claro px-2.5 py-1 text-oro">
        {pendientes} sin enviar
      </span>
    );
  }
  if (error) {
    return (
      <span className="versalita shrink-0 rounded-full bg-oro-claro px-2.5 py-1 text-oro">
        Revisar
      </span>
    );
  }
  return null;
}

/**
 * Si lo que el caficultor cambió ya llegó a la plataforma.
 *
 * La aplicación guarda aunque no haya señal —en la finca es lo normal— y manda
 * los cambios cuando la hay. Eso solo funciona si el productor puede ver en qué
 * va: un café que él da por publicado y que la plataforma nunca recibió es
 * exactamente el tipo de silencio que le cuesta una venta.
 */
export function EstadoDeSincronizacion() {
  const { conectado, pendientes, sincronizando, error, sincronizar } =
    usePanel();

  if (!conectado) {
    return (
      <p className="text-[0.7rem] leading-relaxed text-tinta-suave">
        <strong className="font-semibold text-tostado">
          Sin base de datos.
        </strong>{" "}
        Lo que cambie aquí se guarda en este dispositivo y todavía no viaja a la
        tienda.
      </p>
    );
  }

  if (sincronizando) {
    return (
      <p className="text-[0.7rem] leading-relaxed text-tinta-suave">
        Guardando en CAFETEANDO…
      </p>
    );
  }

  if (pendientes > 0 || error) {
    return (
      <div>
        <p className="text-[0.7rem] leading-relaxed text-cobre">
          {pendientes > 0 ? (
            <>
              <strong className="font-semibold">
                {pendientes}{" "}
                {pendientes === 1 ? "cambio sin enviar" : "cambios sin enviar"}.
              </strong>{" "}
              Están guardados en el teléfono y se mandan solos cuando vuelva la
              señal.
            </>
          ) : (
            error
          )}
        </p>
        <button
          type="button"
          onClick={() => void sincronizar()}
          className="mt-2 min-h-10 rounded-md border border-linea-fuerte px-3 text-[0.7rem] text-tostado transition-colors hover:border-cobre hover:text-cobre"
        >
          Intentar ahora
        </button>
      </div>
    );
  }

  return (
    <p className="text-[0.7rem] leading-relaxed text-tinta-suave">
      Todo guardado en CAFETEANDO.
    </p>
  );
}

/** Encabezado estándar de cada vista del panel */
export function TituloPanel({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string;
  descripcion?: string;
  accion?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-linea pb-5 sm:pb-6">
      <div>
        <h1 className="titular text-[clamp(1.5rem,6vw,2.25rem)] leading-tight">
          {titulo}
        </h1>
        {descripcion && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-tinta-suave sm:text-base">
            {descripcion}
          </p>
        )}
      </div>
      {accion}
    </div>
  );
}

/** Ancho y respiración comunes a todas las vistas */
export function Contenido({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
      {children}
    </div>
  );
}
