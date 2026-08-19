import type { Metadata } from "next";
import Link from "next/link";
import { calendarioDeTostion, caficultorPorId } from "@/lib/datos";
import {
  cupoRestante,
  diasHasta,
  estadoFrescura,
  precioDesde,
  preventaAbierta,
} from "@/lib/negocio";
import { pesos, fechaLarga } from "@/lib/formato";
import { MarcadorFoto } from "@/components/marcador-foto";
import { BarraCupo } from "@/components/cupo";
import {
  InsigniaEstado,
  InsigniaNivel,
  InsigniaPuntaje,
} from "@/components/insignias";
import type { Lote } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Calendario de tostión",
  description:
    "Las fechas exactas en que cada caficultor va a tostar. Reserve en preventa antes del tueste y reciba el café recién salido del tostador.",
};

function Fila({ lote }: { lote: Lote }) {
  const caficultor = caficultorPorId(lote.caficultorId);
  const dias = diasHasta(lote.fechaTuesteProgramada);
  const futuro = dias > 0;
  const frescura = estadoFrescura(lote);
  const restan = cupoRestante(lote);

  return (
    <article className="grid gap-6 border-b border-linea py-8 last:border-0 md:grid-cols-[auto_140px_1fr_auto] md:items-start md:gap-8">
      {/* Fecha */}
      <div className="flex items-baseline gap-3 md:block md:w-24 md:text-right">
        <p className="cifra titular text-3xl leading-none text-espresso">
          {new Date(lote.fechaTuesteProgramada).getDate()}
        </p>
        <p className="versalita text-tinta-suave md:mt-1">
          {new Intl.DateTimeFormat("es-CO", { month: "short" })
            .format(new Date(lote.fechaTuesteProgramada))
            .replace(".", "")}
        </p>
        <p className="text-xs text-tinta-suave md:mt-2">
          {futuro
            ? `en ${dias} ${dias === 1 ? "día" : "días"}`
            : dias === 0
              ? "hoy"
              : `hace ${-dias} ${-dias === 1 ? "día" : "días"}`}
        </p>
      </div>

      {/* Miniatura */}
      <Link href={`/cafes/${lote.slug}`} className="block">
        <MarcadorFoto
          semilla={lote.slug}
          etiqueta={caficultor?.iniciales ?? "CF"}
          className="aspect-[4/3] w-full rounded-md md:aspect-square"
        />
      </Link>

      {/* Datos */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <InsigniaEstado estado={lote.estado} />
          <InsigniaNivel nivel={lote.nivel} />
        </div>

        <h3 className="titular mt-2.5 text-2xl leading-tight">
          <Link href={`/cafes/${lote.slug}`} className="hover:text-cobre">
            {lote.nombre}
          </Link>
        </h3>

        {caficultor && (
          <p className="mt-1 text-sm text-tinta-suave">
            <Link
              href={`/caficultores/${caficultor.slug}`}
              className="hover:text-cobre"
            >
              {caficultor.nombre}
            </Link>{" "}
            · {caficultor.finca}, {caficultor.municipio}
          </p>
        )}

        <p className="mt-2.5 text-sm text-tostado">
          {lote.variedad} · {lote.proceso} ·{" "}
          <span className="cifra">
            {lote.altitudMsnm.toLocaleString("es-CO")} msnm
          </span>
        </p>

        <p className="mt-2 text-sm text-tinta-suave">
          {lote.carta.notas.slice(0, 3).join(" · ")}
        </p>

        <div className="mt-4 max-w-md">
          {preventaAbierta(lote) ? (
            <BarraCupo lote={lote} compacta />
          ) : (
            <p className="text-sm text-tinta-suave">
              {lote.estado === "preventa_cerrada"
                ? `Cupo completo — ${lote.cupoBolsas} bolsas reservadas. Se tuesta el ${fechaLarga(lote.fechaTuesteProgramada)}.`
                : `${frescura.etiqueta} · ${restan > 0 ? `quedan ${restan} bolsas` : "agotado"}`}
            </p>
          )}
        </div>
      </div>

      {/* Acción */}
      <div className="md:w-40 md:text-right">
        <InsigniaPuntaje valor={lote.carta.puntaje} tamano="sm" />
        <p className="mt-3 text-sm text-tinta-suave">
          Desde{" "}
          <span className="cifra block text-lg text-espresso">
            {pesos(precioDesde(lote))}
          </span>
        </p>
        <Link
          href={`/cafes/${lote.slug}`}
          className={`mt-3 inline-block w-full rounded-md px-5 py-2.5 text-center text-sm transition-colors ${
            preventaAbierta(lote)
              ? "bg-espresso text-crema hover:bg-cobre"
              : "border border-linea-fuerte text-tostado hover:border-cobre hover:text-cobre"
          }`}
        >
          {preventaAbierta(lote) ? "Reservar" : "Ver café"}
        </Link>
      </div>
    </article>
  );
}

export default function Calendario() {
  const todos = calendarioDeTostion();
  const proximos = todos.filter((l) => diasHasta(l.fechaTuesteProgramada) >= 0);
  const pasados = todos
    .filter((l) => diasHasta(l.fechaTuesteProgramada) < 0)
    .reverse();

  const bolsasEnPreventa = proximos.reduce(
    (s, l) => s + (preventaAbierta(l) ? cupoRestante(l) : 0),
    0,
  );

  return (
    <>
      <header className="border-b border-linea bg-espresso text-crema">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="versalita text-cobre-claro">Preventa</p>
          <h1 className="titular mt-2 text-[clamp(2.25rem,5.5vw,3.75rem)]">
            Calendario de tostión
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-crema/75">
            Cada caficultor publica la fecha exacta en que va a tostar. Usted
            reserva antes, él tuesta solamente lo vendido y su café sale
            enseguida. Así es como la frescura se cumple por diseño y no por
            esfuerzo.
          </p>

          <dl className="mt-12 flex flex-wrap gap-x-14 gap-y-6 border-t border-crema/20 pt-8">
            {[
              {
                v: String(proximos.filter(preventaAbierta).length),
                t: "preventas abiertas",
              },
              { v: String(bolsasEnPreventa), t: "bolsas disponibles" },
              { v: "0", t: "bolsas en bodega" },
            ].map((d) => (
              <div key={d.t}>
                <dt className="cifra titular text-3xl">{d.v}</dt>
                <dd className="mt-1 text-sm text-crema/60">{d.t}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-14">
        <section>
          <h2 className="titular text-[clamp(1.6rem,3vw,2.25rem)]">
            Próximos tuestes
          </h2>
          <p className="mt-2 max-w-2xl text-tostado">
            Reserve antes de que se llene el cupo. Cuando la preventa se cierra,
            el caficultor tuesta exactamente las bolsas vendidas.
          </p>

          <div className="mt-8">
            {proximos.length > 0 ? (
              proximos.map((l) => <Fila key={l.id} lote={l} />)
            ) : (
              <p className="rounded-lg border border-dashed border-linea-fuerte bg-hueso px-6 py-12 text-center text-tinta-suave">
                No hay tuestes programados en este momento.
              </p>
            )}
          </div>
        </section>

        <section className="mt-20">
          <h2 className="titular text-[clamp(1.6rem,3vw,2.25rem)]">
            Ya tostados
          </h2>
          <p className="mt-2 max-w-2xl text-tostado">
            Lotes que ya salieron del tostador. Cada uno muestra cuántos días
            lleva — si sale de la ventana de frescura, sale del catálogo.
          </p>

          <div className="mt-8">
            {pasados.map((l) => (
              <Fila key={l.id} lote={l} />
            ))}
          </div>
        </section>

        <aside className="mt-20 rounded-lg border border-linea bg-hueso p-8 lg:p-12">
          <h2 className="titular text-2xl">
            ¿Por qué hay que esperar entre 8 y 12 días?
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-tostado">
            Porque el café todavía no existe cuando usted lo compra. No hay una
            bodega con bultos esperando comprador: hay un caficultor que va a
            encender el tostador el día que anunció, con la cantidad exacta que
            se vendió. Esa es toda la diferencia entre un café recién tostado y
            uno que lleva cuatro meses empacado en un estante.
          </p>
          <Link
            href="/como-funciona"
            className="mt-6 inline-block text-sm text-cobre underline underline-offset-4 hover:text-espresso"
          >
            Ver el proceso completo
          </Link>
        </aside>
      </div>
    </>
  );
}
