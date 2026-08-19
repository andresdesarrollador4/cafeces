import Link from "next/link";
import type { Caficultor } from "@/lib/tipos";
import { lotesDeCaficultor } from "@/lib/datos";
import { MarcadorFoto } from "./marcador-foto";

export function TarjetaCaficultor({ caficultor }: { caficultor: Caficultor }) {
  const lotes = lotesDeCaficultor(caficultor.id);

  return (
    <article className="group overflow-hidden rounded-lg border border-linea bg-crema transition-shadow hover:shadow-[0_2px_20px_-8px_rgb(36_24_19_/_0.25)]">
      <Link href={`/caficultores/${caficultor.slug}`} className="block">
        <MarcadorFoto
          semilla={caficultor.slug}
          etiqueta={caficultor.iniciales}
          className="aspect-[3/2] w-full"
        />
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="titular text-xl leading-tight">
              <Link
                href={`/caficultores/${caficultor.slug}`}
                className="transition-colors hover:text-cobre"
              >
                {caficultor.nombre}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-tinta-suave">
              {caficultor.finca} · {caficultor.municipio},{" "}
              {caficultor.departamento}
            </p>
          </div>
          {caficultor.esFundador && (
            <span className="versalita shrink-0 rounded-full border border-cobre/30 bg-crema px-2 py-1 text-cobre">
              Fundador
            </span>
          )}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-tostado italic">
          “{caficultor.lema}”
        </p>

        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-linea pt-4 text-center">
          {[
            {
              t: "Altura",
              v: `${caficultor.altitudMsnm.toLocaleString("es-CO")}`,
              u: "msnm",
            },
            {
              t: "Finca",
              v: caficultor.hectareas.toLocaleString("es-CO"),
              u: "hectáreas",
            },
            { t: "Cafés", v: String(lotes.length), u: "en catálogo" },
          ].map((d) => (
            <div key={d.t}>
              <dt className="versalita text-tinta-suave">{d.t}</dt>
              <dd className="cifra mt-1 text-lg text-espresso">{d.v}</dd>
              <dd className="text-[0.7rem] text-tinta-suave">{d.u}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
