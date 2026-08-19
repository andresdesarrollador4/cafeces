import Link from "next/link";
import {
  caficultores,
  preventasAbiertas,
  recienTostados,
} from "@/lib/datos";
import {
  DIAS_FRESCURA_GRANO,
  DIAS_RECIEN_TOSTADO,
  PUNTAJE_MINIMO,
  PUNTAJE_RESERVA,
  UMBRAL_ENVIO_GRATIS,
  precioDesde,
  rangoNivel,
} from "@/lib/negocio";
import { pesos, fechaCorta } from "@/lib/formato";
import { TarjetaCafe } from "@/components/tarjeta-cafe";
import { TarjetaCaficultor } from "@/components/tarjeta-caficultor";
import { MarcadorFoto } from "@/components/marcador-foto";
import { InsigniaPuntaje } from "@/components/insignias";
import { GranoDeCafe } from "@/components/marca";

const PASOS = [
  {
    n: "01",
    titulo: "El caficultor publica su tueste",
    texto:
      "Anuncia la fecha exacta en que va a tostar el lote y cuántas bolsas va a sacar.",
  },
  {
    n: "02",
    titulo: "Se abre la preventa",
    texto:
      "Usted reserva su bolsa antes de que el café exista. El cupo es real y se agota.",
  },
  {
    n: "03",
    titulo: "Se tuesta lo vendido",
    texto:
      "Ni un gramo de más. No hay bodega, no hay inventario, no hay café esperando comprador.",
  },
  {
    n: "04",
    titulo: "Se empaca y se despacha",
    texto:
      "Con la fecha de tostión impresa en la bolsa y sello de seguridad intacto.",
  },
  {
    n: "05",
    titulo: "Llega recién tostado",
    texto: `Entre el día 3 y el 5 después del tueste. Dentro de la ventana de "Recién tostado".`,
  },
];

export default function Portada() {
  const preventas = preventasAbiertas().slice(0, 3);
  const tostados = recienTostados().slice(0, 3);
  const destacados = caficultores.slice(0, 3);

  return (
    <>
      {/* ------------------------------------------------------------------
          Hero
          ------------------------------------------------------------------ */}
      <section className="border-b border-linea bg-hueso papel">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-24">
          <div>
            <p className="versalita flex items-center gap-2 text-cobre">
              <GranoDeCafe className="size-3" />
              Café de especialidad del Eje Cafetero
            </p>

            <h1 className="titular mt-5 text-[clamp(2.5rem,6.5vw,4.5rem)]">
              El café se tuesta{" "}
              <em className="not-italic text-cobre">después</em> de que usted lo
              compra.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-tostado">
              Cada caficultor publica la fecha en que va a tostar. Usted reserva
              antes, él tuesta exactamente lo vendido y su café sale al día
              siguiente. Ninguna bolsa lleva más de {DIAS_FRESCURA_GRANO} días
              de tostada — y la fecha va impresa para que la compruebe.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/cafes"
                className="rounded-md bg-espresso px-6 py-3.5 text-crema transition-colors hover:bg-cobre"
              >
                Ver los cafés
              </Link>
              <Link
                href="/calendario"
                className="rounded-md border border-linea-fuerte px-6 py-3.5 text-tostado transition-colors hover:border-cobre hover:text-cobre"
              >
                Calendario de tostión
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-linea pt-8">
              {[
                { v: `${PUNTAJE_MINIMO}+`, t: "puntos SCA mínimo" },
                { v: `${DIAS_RECIEN_TOSTADO} días`, t: "ventana recién tostado" },
                { v: "3 días", t: "para pagarle al productor" },
              ].map((d) => (
                <div key={d.t}>
                  <dt className="cifra titular text-2xl text-espresso">{d.v}</dt>
                  <dd className="mt-1 text-xs leading-snug text-tinta-suave">
                    {d.t}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Composición de marcadores mientras no hay fotografía real */}
          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              <MarcadorFoto
                semilla="hero-a"
                etiqueta="LE"
                className="aspect-[3/4] rounded-lg"
              />
              <div className="grid gap-4 pt-10">
                <MarcadorFoto
                  semilla="hero-b"
                  etiqueta="VN"
                  className="aspect-square rounded-lg"
                />
                <MarcadorFoto
                  semilla="hero-c"
                  etiqueta="EJ"
                  className="aspect-square rounded-lg"
                />
              </div>
            </div>

            <div className="absolute -bottom-6 -left-6 max-w-[15rem] rounded-lg border border-linea bg-crema p-4 shadow-[0_8px_30px_-12px_rgb(36_24_19_/_0.4)]">
              <p className="versalita text-verde">Recién tostado</p>
              <p className="mt-1.5 text-sm leading-snug text-tostado">
                Tostado hace 2 días en Villa Nohemí, Santa Rosa de Cabal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------
          Tres promesas
          ------------------------------------------------------------------ */}
      <section className="border-b border-linea">
        <div className="mx-auto grid max-w-6xl gap-px bg-linea sm:grid-cols-3">
          {[
            {
              t: "Frescura que se comprueba",
              d: `La fecha de tostión va visible en la bolsa y en el sitio. Los primeros ${DIAS_RECIEN_TOSTADO} días llevan la etiqueta “Recién tostado”.`,
            },
            {
              t: "Solo café de especialidad",
              d: `Puntaje mínimo de ${PUNTAJE_MINIMO} SCA, con carta de cata de fuente reconocida y verificada antes de publicar.`,
            },
            {
              t: "Directo del caficultor",
              d: "Cada bolsa lleva el nombre de quien la produjo, su finca y su historia. Sin intermediarios entre los dos.",
            },
          ].map((p) => (
            <div key={p.t} className="bg-crema p-8">
              <h2 className="titular text-xl">{p.t}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-tinta-suave">
                {p.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------
          Preventas abiertas
          ------------------------------------------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="versalita text-cobre">Preventa abierta</p>
            <h2 className="titular mt-2 text-[clamp(1.9rem,4vw,2.75rem)]">
              Próximos tuestes
            </h2>
            <p className="mt-3 max-w-xl text-tostado">
              Reserve ahora y reciba el café recién salido del tostador. Cuando
              el cupo se llena, la preventa se cierra.
            </p>
          </div>
          <Link
            href="/calendario"
            className="text-sm text-cobre underline underline-offset-4 hover:text-espresso"
          >
            Ver el calendario completo
          </Link>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {preventas.map((lote) => (
            <TarjetaCafe key={lote.id} lote={lote} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------
          Cómo funciona
          ------------------------------------------------------------------ */}
      <section className="border-y border-linea bg-espresso text-crema">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="versalita text-cobre-claro">Cómo funciona</p>
          <h2 className="titular mt-2 max-w-2xl text-[clamp(1.9rem,4vw,2.75rem)]">
            La espera no es una demora. Es la razón por la que llega fresco.
          </h2>

          <ol className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
            {PASOS.map((paso) => (
              <li key={paso.n} className="border-t border-crema/20 pt-5">
                <span className="cifra titular text-3xl text-cobre-claro">
                  {paso.n}
                </span>
                <h3 className="mt-3 text-base font-medium">{paso.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-crema/65">
                  {paso.texto}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-crema/20 pt-8">
            <p className="text-sm text-crema/65">
              Del pago a su casa: entre 8 y 12 días. Del tostador a su casa:
              entre 3 y 5.
            </p>
            <Link
              href="/como-funciona"
              className="text-sm text-cobre-claro underline underline-offset-4 hover:text-crema"
            >
              Ver el proceso en detalle
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------
          Recién tostados
          ------------------------------------------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="versalita text-verde">Listos para despacho</p>
            <h2 className="titular mt-2 text-[clamp(1.9rem,4vw,2.75rem)]">
              Recién tostados
            </h2>
            <p className="mt-3 max-w-xl text-tostado">
              Lotes ya tostados que salen hoy mismo. Cada uno muestra cuántos
              días lleva desde que salió del tostador.
            </p>
          </div>
          <Link
            href="/cafes"
            className="text-sm text-cobre underline underline-offset-4 hover:text-espresso"
          >
            Ver todo el catálogo
          </Link>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tostados.map((lote) => (
            <TarjetaCafe key={lote.id} lote={lote} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------
          Niveles del catálogo
          ------------------------------------------------------------------ */}
      <section className="border-y border-linea bg-hueso papel">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="versalita text-cobre">El catálogo</p>
          <h2 className="titular mt-2 max-w-2xl text-[clamp(1.9rem,4vw,2.75rem)]">
            Dos niveles, y el puntaje siempre a la vista
          </h2>
          <p className="mt-3 max-w-2xl text-tostado">
            El nivel ubica el café; el puntaje es la prueba. Por eso va impreso
            en cada producto, junto a la carta de cata de quien lo evaluó.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {(
              [
                {
                  nivel: "origen" as const,
                  desc: "Café de especialidad trazable, de finca identificada. La puerta de entrada al catálogo.",
                  ejemplo: 82.5,
                },
                {
                  nivel: "reserva" as const,
                  desc: "Compite de tú a tú con el estándar más alto del mercado colombiano.",
                  ejemplo: 87.25,
                },
              ]
            ).map((n) => (
              <article
                key={n.nivel}
                className={`rounded-lg border bg-crema p-7 ${
                  n.nivel === "reserva"
                    ? "border-oro/40"
                    : "border-linea-fuerte"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="titular text-2xl">
                      Selección{" "}
                      {n.nivel === "reserva" ? "Reserva" : "Origen"}
                    </h3>
                    <p className="cifra mt-1 text-sm text-tinta-suave">
                      {rangoNivel(n.nivel)} puntos SCA
                    </p>
                  </div>
                  <InsigniaPuntaje valor={n.ejemplo} tamano="md" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-tostado">
                  {n.desc}
                </p>
                <Link
                  href={`/cafes?nivel=${n.nivel}`}
                  className="mt-6 inline-block text-sm text-cobre underline underline-offset-4 hover:text-espresso"
                >
                  Ver los cafés de este nivel
                </Link>
              </article>
            ))}
          </div>

          <p className="mt-6 text-sm text-tinta-suave">
            El piso de {PUNTAJE_MINIMO} puntos es el umbral internacional de
            especialidad. Desde {PUNTAJE_RESERVA} el café entra a Reserva.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------
          Caficultores
          ------------------------------------------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="versalita text-cobre">Quién lo produce</p>
            <h2 className="titular mt-2 text-[clamp(1.9rem,4vw,2.75rem)]">
              Los caficultores
            </h2>
            <p className="mt-3 max-w-xl text-tostado">
              No son proveedores anónimos. Cada uno tiene nombre, finca, vereda
              y una forma propia de trabajar el café.
            </p>
          </div>
          <Link
            href="/caficultores"
            className="text-sm text-cobre underline underline-offset-4 hover:text-espresso"
          >
            Conocerlos a todos
          </Link>
        </header>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {destacados.map((c) => (
            <TarjetaCaficultor key={c.id} caficultor={c} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------
          Cierre para caficultores
          ------------------------------------------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <div className="overflow-hidden rounded-lg border border-linea">
          <div className="grid md:grid-cols-[1.3fr_1fr]">
            <div className="bg-crema p-10 lg:p-14">
              <p className="versalita text-cobre">¿Usted produce café?</p>
              <h2 className="titular mt-3 text-[clamp(1.75rem,3.5vw,2.5rem)]">
                Su marca, su precio, su café. Y le pagamos en tres días.
              </h2>
              <p className="mt-4 max-w-lg text-tostado">
                Le construimos la identidad de marca, le publicamos el perfil,
                le llevamos los clientes y le giramos dentro de los 3 días
                hábiles siguientes al recaudo. Usted tuesta y empaca: el café no
                deja de ser suyo en ningún momento.
              </p>
              <Link
                href="/para-caficultores"
                className="mt-8 inline-block rounded-md bg-espresso px-6 py-3.5 text-crema transition-colors hover:bg-cobre"
              >
                Cómo vender en CAFETEANDO
              </Link>
            </div>
            <div className="relative min-h-56">
              <MarcadorFoto
                semilla="cta-caficultores"
                etiqueta="EM"
                className="absolute inset-0 size-full"
              />
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-tinta-suave">
          Envío gratis en pedidos desde{" "}
          <span className="cifra">{pesos(UMBRAL_ENVIO_GRATIS)}</span> ·{" "}
          {preventas.length > 0 && (
            <>
              próximo tueste el{" "}
              {fechaCorta(preventas[0].fechaTuesteProgramada)} desde{" "}
              <span className="cifra">{pesos(precioDesde(preventas[0]))}</span>
            </>
          )}
        </p>
      </section>
    </>
  );
}
