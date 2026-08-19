import Link from "next/link";
import type { Lote } from "@/lib/tipos";
import { caficultorPorId } from "@/lib/datos";
import { precioDesde, preventaAbierta } from "@/lib/negocio";
import { pesos } from "@/lib/formato";
import { MarcadorFoto } from "./marcador-foto";
import { InsigniaFrescura, InsigniaNivel, InsigniaPuntaje } from "./insignias";
import { BarraCupo } from "./cupo";

export function TarjetaCafe({ lote }: { lote: Lote }) {
  const caficultor = caficultorPorId(lote.caficultorId);
  const enPreventa = preventaAbierta(lote);

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-linea bg-crema transition-shadow hover:shadow-[0_2px_20px_-8px_rgb(36_24_19_/_0.25)]">
      <Link href={`/cafes/${lote.slug}`} className="relative block">
        <MarcadorFoto
          semilla={lote.slug}
          etiqueta={caficultor?.iniciales ?? "CF"}
          className="aspect-[4/5] w-full"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          <InsigniaFrescura lote={lote} />
          {enPreventa && (
            <span className="versalita rounded-full bg-cobre px-2.5 py-1 text-crema">
              En preventa
            </span>
          )}
        </div>
        <div className="absolute right-3 bottom-3">
          <InsigniaPuntaje valor={lote.carta.puntaje} tamano="sm" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <InsigniaNivel nivel={lote.nivel} className="self-start" />

        <h3 className="titular mt-3 text-xl leading-tight">
          <Link
            href={`/cafes/${lote.slug}`}
            className="transition-colors hover:text-cobre"
          >
            {lote.nombre}
          </Link>
        </h3>

        {caficultor && (
          <p className="mt-1.5 text-sm text-tinta-suave">
            <Link
              href={`/caficultores/${caficultor.slug}`}
              className="transition-colors hover:text-cobre"
            >
              {caficultor.finca}
            </Link>{" "}
            · {caficultor.municipio}, {caficultor.departamento}
          </p>
        )}

        <ul className="mt-3.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-tinta-suave">
          <li>{lote.variedad}</li>
          <li aria-hidden="true">·</li>
          <li>{lote.proceso}</li>
          <li aria-hidden="true">·</li>
          <li className="cifra">{lote.altitudMsnm.toLocaleString("es-CO")} msnm</li>
        </ul>

        <p className="mt-3 text-sm text-tostado">
          {lote.carta.notas.slice(0, 3).join(" · ")}
        </p>

        {enPreventa && (
          <div className="mt-4">
            <BarraCupo lote={lote} compacta />
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="text-sm text-tinta-suave">
            Desde{" "}
            <span className="cifra text-lg font-medium text-espresso">
              {pesos(precioDesde(lote))}
            </span>
          </p>
          <Link
            href={`/cafes/${lote.slug}`}
            className="rounded-md bg-espresso px-4 py-2 text-sm text-crema transition-colors hover:bg-cobre"
          >
            Ver café
          </Link>
        </div>
      </div>
    </article>
  );
}
