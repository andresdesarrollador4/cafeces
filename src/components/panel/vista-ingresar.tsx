"use client";

/**
 * Entrada al panel.
 *
 * Dos caminos, según haya base de datos detrás o no:
 *
 * - **Conectado.** Correo y contraseña, las que el equipo de CAFETEANDO entrega
 *   durante la vinculación. No hay registro abierto y es a propósito: al
 *   caficultor se le abre la cuenta cuando ya se verificó quién es y de qué
 *   finca, que es el mismo filtro que sostiene la credibilidad del catálogo.
 *
 * - **Maqueta.** Se escoge con qué caficultor entrar, sin contraseña. Es lo que
 *   permite mostrarle la aplicación a un productor durante la prospección sin
 *   tener que abrirle una cuenta primero.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { caficultores, lotesDeCaficultor } from "@/lib/datos";
import { Logotipo } from "@/components/marca";
import { usePanel } from "./sesion";

export function VistaIngresar() {
  const { conectado } = usePanel();

  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col justify-center px-4 py-12">
      <header>
        <Link href="/" className="text-2xl text-espresso">
          <Logotipo />
        </Link>
        <h1 className="titular mt-7 text-[clamp(2rem,5vw,3rem)] leading-tight">
          Entre a su panel
        </h1>
        <p className="mt-4 max-w-xl leading-relaxed text-tostado">
          Aquí el caficultor arma su perfil, registra sus cafés, programa la
          fecha de tostión y decide cuándo sale a la tienda.
        </p>
      </header>

      {conectado ? <FormularioCuenta /> : <SelectorDeMaqueta />}

      <p className="mt-6 text-sm text-tinta-suave">
        ¿Todavía no vende en CAFETEANDO?{" "}
        <Link href="/para-caficultores" className="text-cobre hover:underline">
          Cómo vincular su finca
        </Link>
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------
   Con base de datos
   ------------------------------------------------------------------------- */

function FormularioCuenta() {
  const { ingresarConCorreo } = usePanel();
  const router = useRouter();

  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    setEntrando(true);
    setError(null);
    try {
      await ingresarConCorreo(correo, clave);
      router.push("/panel");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setEntrando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="mt-10 max-w-sm">
      <label className="block">
        <span className="versalita text-tostado">Correo</span>
        <input
          type="email"
          required
          autoComplete="username"
          inputMode="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-linea-fuerte bg-crema px-3 py-2.5 text-espresso outline-none focus:border-cobre"
        />
      </label>

      <label className="mt-5 block">
        <span className="versalita text-tostado">Contraseña</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-linea-fuerte bg-crema px-3 py-2.5 text-espresso outline-none focus:border-cobre"
        />
      </label>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-cobre bg-hueso px-3 py-2.5 text-sm text-cobre"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={entrando}
        className="mt-6 w-full rounded-md bg-espresso px-4 py-3 text-crema transition-colors hover:bg-cobre disabled:opacity-50"
      >
        {entrando ? "Entrando…" : "Entrar"}
      </button>

      <p className="mt-5 text-xs leading-relaxed text-tinta-suave">
        La cuenta se la abre el equipo de CAFETEANDO cuando se vincula su finca.
        Si no la tiene o se le olvidó la contraseña, escríbanos y se la
        reponemos.
      </p>
    </form>
  );
}

/* -------------------------------------------------------------------------
   Sin base de datos — la maqueta
   ------------------------------------------------------------------------- */

function SelectorDeMaqueta() {
  const { ingresarSimulado, listo, caficultor } = usePanel();
  const router = useRouter();

  function entrar(id: string) {
    ingresarSimulado(id);
    router.push("/panel");
  }

  return (
    <>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-tinta-suave">
        Escoja con cuál finca quiere entrar.
      </p>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {caficultores.map((c) => {
          const cuantos = lotesDeCaficultor(c.id).length;
          const actual = listo && caficultor?.id === c.id;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => entrar(c.id)}
                className="flex w-full items-center gap-4 rounded-lg border border-linea bg-crema px-4 py-4 text-left transition-colors hover:border-cobre hover:bg-hueso"
              >
                <span
                  aria-hidden="true"
                  className="titular grid size-12 shrink-0 place-items-center rounded-full bg-espresso text-sm tracking-wide text-crema"
                >
                  {c.iniciales}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-espresso">
                    {c.nombre}
                  </span>
                  <span className="block truncate text-sm text-tinta-suave">
                    {c.finca} · {c.municipio}, {c.departamento}
                  </span>
                  <span className="cifra mt-1 block text-xs text-tinta-suave">
                    {cuantos === 1 ? "1 café registrado" : `${cuantos} cafés registrados`}
                    {actual && " · sesión abierta"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 rounded-md border border-dashed border-linea-fuerte bg-hueso px-4 py-3 text-xs leading-relaxed text-tinta-suave">
        <strong className="font-semibold text-tostado">Sin base de datos.</strong>{" "}
        No hay usuarios ni contraseñas todavía. Lo que usted cambie aquí se
        guarda en este dispositivo y no viaja a ningún servidor.
      </p>
    </>
  );
}
