import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  caficultores,
  caficultorPorSlug,
  lotesDeCaficultor,
} from "@/lib/datos";
import { fechaLarga } from "@/lib/formato";
import { MarcadorFoto } from "@/components/marcador-foto";
import { TarjetaCafe } from "@/components/tarjeta-cafe";
import type { ModalidadDespacho } from "@/lib/tipos";

const DESPACHOS: Record<ModalidadDespacho, { titulo: string; texto: string }> = {
  gestion: {
    titulo: "Despacho gestionado",
    texto:
      "CAFETEANDO contrata la transportadora, genera la guía y coordina la recogida en la finca.",
  },
  punto_entrega: {
    titulo: "Punto de entrega",
    texto:
      "La finca queda en una vereda sin cobertura de transportadora. El café se entrega en el punto bajo acta firmada y sale el mismo día.",
  },
  propio: {
    titulo: "Despacho propio",
    texto:
      "El caficultor despacha por su cuenta cumpliendo las políticas de la plataforma: empaque con válvula, fecha visible, sello y guía registrada.",
  },
};

export function generateStaticParams() {
  return caficultores.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/caficultores/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = caficultorPorSlug(slug);
  if (!c) return { title: "Caficultor no encontrado" };

  return {
    title: `${c.nombre} — ${c.finca}`,
    description: `${c.finca}, ${c.vereda}, ${c.municipio} (${c.departamento}). ${c.hectareas} hectáreas a ${c.altitudMsnm} msnm. ${c.lema}.`,
  };
}

export default async function PerfilDeCaficultor({
  params,
}: PageProps<"/caficultores/[slug]">) {
  const { slug } = await params;
  const caficultor = caficultorPorSlug(slug);
  if (!caficultor) notFound();

  const lotes = lotesDeCaficultor(caficultor.id);
  const despacho = DESPACHOS[caficultor.modalidadDespacho];
  const mejorPuntaje = lotes.length
    ? Math.max(...lotes.map((l) => l.carta.puntaje))
    : null;

  return (
    <>
      {/* Portada del perfil */}
      <header className="relative">
        <MarcadorFoto
          semilla={`portada-${caficultor.slug}`}
          etiqueta={caficultor.iniciales}
          className="h-56 w-full sm:h-72 lg:h-80"
          intensidad={0.8}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 to-transparent" />
      </header>

      <div className="mx-auto max-w-6xl px-4">
        <div className="-mt-16 grid gap-10 lg:grid-cols-[1fr_330px] lg:gap-14">
          {/* Columna principal */}
          <div>
            <div className="rounded-lg border border-linea bg-crema p-8 shadow-[0_8px_30px_-16px_rgb(36_24_19_/_0.4)]">
              <nav
                aria-label="Ruta de navegación"
                className="text-sm text-tinta-suave"
              >
                <Link href="/caficultores" className="hover:text-cobre">
                  Caficultores
                </Link>
                <span className="mx-2" aria-hidden="true">
                  /
                </span>
                <span className="text-espresso">{caficultor.nombre}</span>
              </nav>

              <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="titular text-[clamp(2.25rem,5vw,3.25rem)] leading-[1.05]">
                    {caficultor.nombre}
                  </h1>
                  <p className="mt-2 text-lg text-tostado">
                    {caficultor.finca} · {caficultor.vereda}
                  </p>
                  <p className="text-tinta-suave">
                    {caficultor.municipio}, {caficultor.departamento}
                  </p>
                </div>
                {caficultor.esFundador && (
                  <span className="versalita rounded-full border border-cobre/30 bg-hueso px-3 py-1.5 text-cobre">
                    Caficultor fundador
                  </span>
                )}
              </div>

              <p className="titular mt-6 border-l-2 border-cobre pl-5 text-xl leading-snug text-tostado italic">
                “{caficultor.lema}”
              </p>
            </div>

            {/* Historia */}
            <section className="mt-14">
              <h2 className="titular text-2xl">Su historia</h2>
              <div className="mt-5 space-y-5">
                {caficultor.historia.map((parrafo, i) => (
                  <p
                    key={i}
                    className="text-lg leading-relaxed text-tostado first:text-xl first:leading-relaxed"
                  >
                    {parrafo}
                  </p>
                ))}
              </div>
            </section>

            {/* Galería */}
            <section className="mt-14">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {["finca", "beneficiadero", "secado"].map((s) => (
                  <figure key={s}>
                    <MarcadorFoto
                      semilla={`${caficultor.slug}-${s}`}
                      etiqueta={caficultor.iniciales}
                      className="aspect-square rounded-lg"
                      intensidad={0.7}
                    />
                    <figcaption className="mt-2 text-xs text-tinta-suave capitalize">
                      {s}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-4 text-xs text-tinta-suave">
                Fotografía pendiente — se recoge durante la vinculación, con guía
                de fotografía o fotógrafo local según el paquete contratado.
              </p>
            </section>

            {/* Cafés */}
            <section className="mt-16">
              <h2 className="titular text-[clamp(1.6rem,3vw,2.25rem)]">
                {lotes.length === 1
                  ? "Su café en el catálogo"
                  : "Sus cafés en el catálogo"}
              </h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {lotes.map((l) => (
                  <TarjetaCafe key={l.id} lote={l} />
                ))}
              </div>
            </section>
          </div>

          {/* Barra lateral */}
          <aside className="lg:sticky lg:top-32 lg:mt-24 lg:self-start">
            <div className="rounded-lg border border-linea bg-hueso p-6">
              <h2 className="versalita text-tostado">La finca</h2>
              <dl className="mt-4 space-y-0">
                {[
                  {
                    t: "Altura",
                    v: `${caficultor.altitudMsnm.toLocaleString("es-CO")} msnm`,
                  },
                  {
                    t: "Extensión",
                    v: `${caficultor.hectareas.toLocaleString("es-CO")} hectáreas`,
                  },
                  { t: "Variedades", v: caficultor.variedades.join(", ") },
                  {
                    t: "Cafés publicados",
                    v: String(lotes.length),
                  },
                  ...(mejorPuntaje
                    ? [
                        {
                          t: "Puntaje más alto",
                          v: `${mejorPuntaje.toLocaleString("es-CO", { minimumFractionDigits: 1 })} SCA`,
                        },
                      ]
                    : []),
                  {
                    t: "En CAFETEANDO desde",
                    v: fechaLarga(caficultor.vinculadoDesde),
                  },
                ].map((d) => (
                  <div
                    key={d.t}
                    className="flex justify-between gap-4 border-b border-linea py-3 last:border-0"
                  >
                    <dt className="shrink-0 text-sm text-tinta-suave">{d.t}</dt>
                    <dd className="text-right text-sm font-medium text-espresso">
                      {d.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 rounded-lg border border-linea bg-crema p-6">
              <h2 className="versalita text-tostado">{despacho.titulo}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-tinta-suave">
                {despacho.texto}
              </p>
            </div>

            <div className="mt-5 rounded-lg border border-dashed border-linea-fuerte p-6">
              <h2 className="versalita text-tostado">El café sigue siendo suyo</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-tinta-suave">
                {caficultor.nombre.split(" ")[0]} tuesta, empaca y rotula su
                propio café. CAFETEANDO aporta el canal, la marca, el tráfico y
                la gestión del pago — y le gira dentro de los 3 días hábiles
                siguientes al recaudo.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
