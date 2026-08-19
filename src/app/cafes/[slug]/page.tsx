import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  lotes,
  loteporSlug,
  caficultorPorId,
  lotesDeCaficultor,
} from "@/lib/datos";
import {
  estadoFrescura,
  preventaAbierta,
  nombreNivel,
  DIAS_FRESCURA_GRANO,
} from "@/lib/negocio";
import { fechaLarga, puntaje as fmtPuntaje } from "@/lib/formato";
import { MarcadorFoto } from "@/components/marcador-foto";
import {
  InsigniaFrescura,
  InsigniaNivel,
  InsigniaPuntaje,
  InsigniaEstado,
} from "@/components/insignias";
import { BarraCupo } from "@/components/cupo";
import { SelectorCompra } from "@/components/carrito/selector-compra";
import { TarjetaCafe } from "@/components/tarjeta-cafe";
import type { CartaDeCata } from "@/lib/tipos";

const FUENTES: Record<CartaDeCata["fuente"], string> = {
  q_grader: "Catador Q Grader certificado",
  laboratorio_cooperativa: "Laboratorio de cooperativa",
  almacafe: "Almacafé · FNC",
  aliado_plataforma: "Laboratorio aliado de CAFETEANDO",
};

export function generateStaticParams() {
  return lotes.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/cafes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lote = loteporSlug(slug);
  if (!lote) return { title: "Café no encontrado" };

  const caficultor = caficultorPorId(lote.caficultorId);
  return {
    title: `${lote.nombre} — ${caficultor?.finca ?? ""}`,
    description: `${lote.variedad}, ${lote.proceso}, ${lote.altitudMsnm} msnm. ${fmtPuntaje(lote.carta.puntaje)} puntos SCA. Notas de ${lote.carta.notas.slice(0, 3).join(", ").toLowerCase()}. Tostado bajo pedido por ${caficultor?.nombre ?? "el productor"}.`,
  };
}

function BarraAtributo({ etiqueta, valor }: { etiqueta: string; valor: number }) {
  // La escala útil de una carta de cata va de 6 a 10 puntos
  const porcentaje = Math.max(0, Math.min(100, ((valor - 6) / 4) * 100));
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-xs text-tinta-suave">{etiqueta}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-pergamino">
        <div
          className="h-full rounded-full bg-cobre"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
      <span className="cifra w-9 shrink-0 text-right text-xs text-espresso">
        {valor.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
      </span>
    </div>
  );
}

export default async function FichaDeCafe({
  params,
}: PageProps<"/cafes/[slug]">) {
  const { slug } = await params;
  const lote = loteporSlug(slug);
  if (!lote) notFound();

  const caficultor = caficultorPorId(lote.caficultorId);
  if (!caficultor) notFound();

  const frescura = estadoFrescura(lote);
  const enPreventa = preventaAbierta(lote);
  const hermanos = lotesDeCaficultor(caficultor.id).filter(
    (l) => l.id !== lote.id,
  );

  const fichaTecnica = [
    { t: "Variedad", v: lote.variedad },
    { t: "Proceso", v: lote.proceso },
    { t: "Altura", v: `${lote.altitudMsnm.toLocaleString("es-CO")} msnm` },
    { t: "Perfil de tostión", v: lote.perfilTostion },
    { t: "Finca", v: caficultor.finca },
    { t: "Vereda", v: caficultor.vereda },
    {
      t: "Municipio",
      v: `${caficultor.municipio}, ${caficultor.departamento}`,
    },
    { t: "Productor", v: caficultor.nombre },
  ];

  return (
    <>
      {/* Migas */}
      <nav
        aria-label="Ruta de navegación"
        className="mx-auto max-w-6xl px-4 pt-6 text-sm text-tinta-suave"
      >
        <Link href="/cafes" className="hover:text-cobre">
          Cafés
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <Link
          href={`/caficultores/${caficultor.slug}`}
          className="hover:text-cobre"
        >
          {caficultor.finca}
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-espresso">{lote.nombre}</span>
      </nav>

      <article className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-14">
          {/* ------------------------------------------------------------
              Columna principal
              ------------------------------------------------------------ */}
          <div>
            <div className="relative">
              <MarcadorFoto
                semilla={lote.slug}
                etiqueta={caficultor.iniciales}
                className="aspect-[4/3] w-full rounded-lg"
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <InsigniaFrescura lote={lote} />
                <InsigniaEstado estado={lote.estado} />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {["detalle-a", "detalle-b", "detalle-c"].map((s) => (
                <MarcadorFoto
                  key={s}
                  semilla={`${lote.slug}-${s}`}
                  etiqueta={caficultor.iniciales}
                  className="aspect-[4/3] rounded-md"
                  intensidad={0.7}
                />
              ))}
            </div>

            <p className="mt-3 text-xs text-tinta-suave">
              Fotografía pendiente — los caficultores entregan su material
              durante la vinculación.
            </p>

            {/* Descripción */}
            <section className="mt-12">
              <h2 className="titular text-2xl">Sobre este lote</h2>
              <p className="mt-4 text-lg leading-relaxed text-tostado">
                {lote.descripcion}
              </p>
            </section>

            {/* Ficha técnica */}
            <section className="mt-12">
              <h2 className="titular text-2xl">Ficha técnica</h2>
              <dl className="mt-5 grid gap-x-8 gap-y-0 sm:grid-cols-2">
                {fichaTecnica.map((f) => (
                  <div
                    key={f.t}
                    className="flex justify-between gap-4 border-b border-linea py-3.5"
                  >
                    <dt className="text-sm text-tinta-suave">{f.t}</dt>
                    <dd className="text-right text-sm font-medium text-espresso">
                      {f.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Carta de cata */}
            <section className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="titular text-2xl">Carta de cata</h2>
                <InsigniaPuntaje valor={lote.carta.puntaje} tamano="lg" />
              </div>

              <div className="mt-5 rounded-lg border border-linea bg-hueso p-6">
                <div className="flex flex-wrap gap-2">
                  {lote.carta.notas.map((nota) => (
                    <span
                      key={nota}
                      className="rounded-full border border-linea-fuerte bg-crema px-3 py-1.5 text-sm text-tostado"
                    >
                      {nota}
                    </span>
                  ))}
                </div>

                <div className="mt-7 space-y-3">
                  <BarraAtributo etiqueta="Fragancia" valor={lote.carta.fragancia} />
                  <BarraAtributo etiqueta="Sabor" valor={lote.carta.sabor} />
                  <BarraAtributo etiqueta="Acidez" valor={lote.carta.acidez} />
                  <BarraAtributo etiqueta="Cuerpo" valor={lote.carta.cuerpo} />
                  <BarraAtributo etiqueta="Balance" valor={lote.carta.balance} />
                </div>

                <dl className="mt-7 space-y-2.5 border-t border-linea pt-5 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-tinta-suave">Evaluado por</dt>
                    <dd className="text-right text-espresso">
                      {lote.carta.entidad}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-tinta-suave">Tipo de fuente</dt>
                    <dd className="text-right text-espresso">
                      {FUENTES[lote.carta.fuente]}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-tinta-suave">Fecha de la cata</dt>
                    <dd className="text-right text-espresso">
                      {fechaLarga(lote.carta.fecha)}
                    </dd>
                  </div>
                </dl>

                {lote.carta.verificadoPor && lote.carta.verificadoEn && (
                  <p className="mt-5 flex items-start gap-2.5 rounded-md border border-verde/25 bg-verde-claro px-4 py-3 text-sm text-verde">
                    <svg
                      viewBox="0 0 20 20"
                      className="mt-0.5 size-4 shrink-0"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M10 1.5l2.2 1.6 2.7-.2.9 2.6 2.2 1.6-1 2.5 1 2.5-2.2 1.6-.9 2.6-2.7-.2L10 18.5l-2.2-1.6-2.7.2-.9-2.6L2 12.9l1-2.5-1-2.5 2.2-1.6.9-2.6 2.7.2L10 1.5zm3.6 6.1l-1.2-1.1-3.2 3.6-1.6-1.5-1.1 1.2 2.8 2.6 4.3-4.8z" />
                    </svg>
                    <span>
                      Carta verificada por {lote.carta.verificadoPor} el{" "}
                      {fechaLarga(lote.carta.verificadoEn)}. Ningún café se
                      publica sin esta revisión.
                    </span>
                  </p>
                )}
              </div>
            </section>

            {/* Preparación */}
            <section className="mt-12">
              <h2 className="titular text-2xl">Cómo prepararlo</h2>
              <p className="mt-3 text-tostado">
                Este perfil de tostión ({lote.perfilTostion.toLowerCase()})
                rinde mejor en:
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {lote.metodosSugeridos.map((m) => (
                  <li
                    key={m}
                    className="rounded-md border border-linea-fuerte bg-crema px-4 py-2 text-sm text-tostado"
                  >
                    {m}
                  </li>
                ))}
              </ul>
            </section>

            {/* El caficultor */}
            <section className="mt-12">
              <h2 className="titular text-2xl">Quién lo produce</h2>
              <div className="mt-5 overflow-hidden rounded-lg border border-linea">
                <div className="grid sm:grid-cols-[180px_1fr]">
                  <Link
                    href={`/caficultores/${caficultor.slug}`}
                    className="relative min-h-40"
                  >
                    <MarcadorFoto
                      semilla={caficultor.slug}
                      etiqueta={caficultor.iniciales}
                      className="absolute inset-0 size-full"
                    />
                  </Link>
                  <div className="bg-crema p-6">
                    <h3 className="titular text-xl">
                      <Link
                        href={`/caficultores/${caficultor.slug}`}
                        className="hover:text-cobre"
                      >
                        {caficultor.nombre}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-tinta-suave">
                      {caficultor.finca} · {caficultor.vereda},{" "}
                      {caficultor.municipio}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-tostado">
                      {caficultor.historia[0]}
                    </p>
                    <Link
                      href={`/caficultores/${caficultor.slug}`}
                      className="mt-4 inline-block text-sm text-cobre underline underline-offset-4 hover:text-espresso"
                    >
                      Leer su historia completa
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ------------------------------------------------------------
              Columna de compra
              ------------------------------------------------------------ */}
          <div className="lg:sticky lg:top-32 lg:self-start">
            <InsigniaNivel nivel={lote.nivel} />

            <h1 className="titular mt-3 text-[clamp(2rem,4.5vw,3rem)] leading-[1.05]">
              {lote.nombre}
            </h1>

            <p className="mt-3 text-tostado">
              <Link
                href={`/caficultores/${caficultor.slug}`}
                className="underline underline-offset-4 hover:text-cobre"
              >
                {caficultor.finca}
              </Link>{" "}
              · {caficultor.municipio}, {caficultor.departamento}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-tinta-suave">
              {lote.carta.notas.join(" · ")}
            </p>

            {enPreventa && (
              <div className="mt-6">
                <BarraCupo lote={lote} />
              </div>
            )}

            {lote.fechaTuesteDeclarada && (
              <div className="mt-6 rounded-lg border border-linea bg-hueso p-4">
                <p className="versalita text-tinta-suave">Fecha de tostión</p>
                <p className="mt-1.5 text-espresso">
                  {fechaLarga(lote.fechaTuesteDeclarada)}
                </p>
                <p className="mt-1 text-xs text-tinta-suave">
                  {frescura.dias === 0
                    ? "Tostado hoy"
                    : `Hace ${frescura.dias} ${frescura.dias === 1 ? "día" : "días"}`}{" "}
                  · La promesa cubre hasta {DIAS_FRESCURA_GRANO} días en grano
                </p>
              </div>
            )}

            <div className="mt-6">
              <SelectorCompra lote={lote} />
            </div>

            <div className="mt-6 rounded-lg border border-dashed border-linea-fuerte px-5 py-4">
              <p className="versalita text-tostado">
                {nombreNivel(lote.nivel)}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-tinta-suave">
                {lote.nivel === "reserva"
                  ? "Desde 84 puntos SCA. Compite con el estándar más alto del mercado colombiano."
                  : "Entre 80 y 83,9 puntos SCA. Café de especialidad trazable, de finca identificada."}
              </p>
            </div>
          </div>
        </div>

        {/* Otros cafés de la misma finca */}
        {hermanos.length > 0 && (
          <section className="mt-24 border-t border-linea pt-14">
            <h2 className="titular text-[clamp(1.6rem,3vw,2.25rem)]">
              Más de {caficultor.finca}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {hermanos.map((l) => (
                <TarjetaCafe key={l.id} lote={l} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
