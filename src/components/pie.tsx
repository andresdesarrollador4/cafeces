import Link from "next/link";
import { Logotipo } from "./marca";
import { pesos } from "@/lib/formato";
import {
  UMBRAL_ENVIO_GRATIS,
  DIAS_FRESCURA_GRANO,
  PUNTAJE_MINIMO,
} from "@/lib/negocio";

const COLUMNAS = [
  {
    titulo: "Comprar",
    enlaces: [
      { href: "/cafes", texto: "Todos los cafés" },
      { href: "/cafes?nivel=reserva", texto: "Selección Reserva" },
      { href: "/cafes?nivel=origen", texto: "Selección Origen" },
      { href: "/calendario", texto: "Calendario de tostión" },
    ],
  },
  {
    titulo: "Conocer",
    enlaces: [
      { href: "/caficultores", texto: "Los caficultores" },
      { href: "/como-funciona", texto: "Cómo funciona" },
      { href: "/como-funciona#frescura", texto: "La promesa de frescura" },
      { href: "/como-funciona#niveles", texto: "Niveles del catálogo" },
    ],
  },
  {
    titulo: "Caficultores",
    enlaces: [
      { href: "/para-caficultores", texto: "Vender en CAFETEANDO" },
      { href: "/para-caficultores#servicios", texto: "Servicios de marca" },
      { href: "/para-caficultores#pago", texto: "Cómo y cuándo se paga" },
      { href: "/panel", texto: "Entrar al panel" },
    ],
  },
];

export function Pie() {
  return (
    <footer className="mt-24 border-t border-linea bg-hueso">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="text-xl text-espresso">
              <Logotipo />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-tinta-suave">
              El canal digital donde el caficultor muestra su marca, vende
              directo y el café llega recién tostado.
            </p>
            <p className="mt-4 text-sm text-tinta-suave">
              Eje Cafetero · Colombia
            </p>
          </div>

          {COLUMNAS.map((col) => (
            <div key={col.titulo}>
              <h2 className="versalita text-tostado">{col.titulo}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.enlaces.map((e) => (
                  <li key={e.href + e.texto}>
                    <Link
                      href={e.href}
                      className="text-sm text-tinta-suave transition-colors hover:text-cobre"
                    >
                      {e.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-3 border-t border-linea pt-8 sm:grid-cols-3">
          {[
            {
              titulo: "Frescura verificable",
              texto: `Ningún café con más de ${DIAS_FRESCURA_GRANO} días de tostado`,
            },
            {
              titulo: "Solo especialidad",
              texto: `Puntaje mínimo ${PUNTAJE_MINIMO} SCA, con carta de cata`,
            },
            {
              titulo: "Envío gratis",
              texto: `En pedidos desde ${pesos(UMBRAL_ENVIO_GRATIS)}`,
            },
          ].map((item) => (
            <div key={item.titulo}>
              <p className="versalita text-tostado">{item.titulo}</p>
              <p className="mt-1 text-sm text-tinta-suave">{item.texto}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-linea pt-6 text-xs text-tinta-suave sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CAFETEANDO · Todos los derechos reservados</p>
          <div className="flex gap-5">
            <span>Tratamiento de datos</span>
            <span>Términos y condiciones</span>
            <span>Política de envíos</span>
          </div>
        </div>

        <p className="mt-8 rounded-md border border-dashed border-linea-fuerte bg-crema px-4 py-3 text-xs text-tinta-suave">
          <strong className="font-semibold text-tostado">Maqueta visual — Fase 0.</strong>{" "}
          Datos simulados, sin backend ni pasarela de pago. Los caficultores,
          fincas y lotes de este sitio son ilustrativos.
        </p>
      </div>
    </footer>
  );
}
