"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * La app no tiene portada: abre en el panel.
 *
 * El redireccionamiento es del lado del cliente porque en un sitio exportado no
 * hay servidor que responda un 30x. Desde `/panel`, la cáscara decide: si no
 * hay sesión manda a `/panel/ingresar`.
 */
export default function Inicio() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/panel");
  }, [router]);

  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <p className="text-sm text-tinta-suave">Abriendo su panel…</p>
    </div>
  );
}
