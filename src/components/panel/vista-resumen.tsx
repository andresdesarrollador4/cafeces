"use client";

/**
 * Tablero del caficultor.
 *
 * El orden es deliberado y cambió: antes abría con cuatro tarjetas de cifras y
 * lo que había que hacer quedaba debajo, a dos pantallas de distancia en un
 * teléfono. Ahora abre con **lo que hay que hacer hoy**, porque a esta pantalla
 * se entra a trabajar, no a consultar un informe. Las cifras siguen estando,
 * más abajo y más compactas: se miran una vez a la semana, no cada vez.
 */

import Link from "next/link";
import type { Lote } from "@/lib/tipos";
import {
  COMISION_FUNDADOR,
  cupoRestante,
  diasHasta,
  estaPublicado,
  pendientesDelCaficultor,
  precioDesde,
  preventaAbierta,
  requisitosDelLote,
  requisitosDelPerfil,
} from "@/lib/negocio";
import { fechaLarga, pesos } from "@/lib/formato";
import { InsigniaEstado } from "@/components/insignias";
import { rutaLote } from "@/lib/almacen-panel";
import { Contenido } from "./cascaron";
import { Aviso, Boton, Seccion } from "./campos";
import { parcheDe } from "./estado-lote";
import { usePanel } from "./sesion";

/** Un tueste se considera de hoy desde que llega la fecha comprometida */
function toca(lote: Lote): boolean {
  return lote.fechaTuesteDeclarada === null && diasHasta(lote.fechaTuesteProgramada) <= 0;
}

export function VistaResumen() {
  const { caficultor, lotes } = usePanel();
  if (!caficultor) return null;

  const publicados = lotes.filter(estaPublicado);
  const enPreventa = lotes.filter(preventaAbierta);
  const bolsas = lotes.reduce((n, l) => n + l.cupoVendido, 0);
  const vendido = lotes.reduce((v, l) => v + l.cupoVendido * precioDesde(l), 0);

  const paraTostarHoy = lotes.filter(toca);

  const porTostar = lotes
    .filter((l) => l.fechaTuesteDeclarada === null && l.estado !== "borrador")
    .sort(
      (a, b) =>
        new Date(a.fechaTuesteProgramada).getTime() -
        new Date(b.fechaTuesteProgramada).getTime(),
    );

  const faltaPerfil = pendientesDelCaficultor(requisitosDelPerfil(caficultor));
  const lotesIncompletos = lotes
    .map((l) => ({ lote: l, falta: pendientesDelCaficultor(requisitosDelLote(l)) }))
    .filter((x) => x.falta.length > 0);

  const alDia =
    faltaPerfil.length === 0 &&
    lotesIncompletos.length === 0 &&
    paraTostarHoy.length === 0;

  return (
    <Contenido>
      {/* Encabezado corto: en el teléfono, tres líneas de bienvenida son tres
          líneas menos de trabajo visible. */}
      <header className="border-b border-linea pb-5">
        <h1 className="titular text-[clamp(1.5rem,6vw,2.25rem)] leading-tight">
          Hola, {caficultor.nombre.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-tinta-suave">
          {caficultor.finca} · {caficultor.municipio}
        </p>
      </header>

      <div className="mt-6 space-y-5">
        <SeccionHoy
          alDia={alDia}
          paraTostarHoy={paraTostarHoy}
          faltaPerfil={faltaPerfil}
          lotesIncompletos={lotesIncompletos}
        />

        <Seccion
          titulo="Próximos tuestes"
          descripcion="La fecha que usted comprometió con quien ya le compró."
          accion={
            <Link
              href="/panel/tueste"
              className="inline-flex min-h-10 items-center text-sm text-cobre transition-colors hover:underline"
            >
              Ver calendario
            </Link>
          }
        >
          {porTostar.length === 0 ? (
            <Aviso>
              No tiene tuestes programados. Abra la preventa de un lote para
              comprometer una fecha.
            </Aviso>
          ) : (
            <ul>
              {porTostar.slice(0, 4).map((lote) => (
                <FilaTueste key={lote.id} lote={lote} />
              ))}
            </ul>
          )}
        </Seccion>

        {/* Las cifras, abajo y en dos columnas: informan, no piden nada. */}
        <section>
          <h2 className="versalita mb-3 text-tinta-suave">Cómo va</h2>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Cifra
              titulo="En la tienda"
              valor={String(publicados.length)}
              nota={`de ${lotes.length} ${lotes.length === 1 ? "café" : "cafés"}`}
            />
            <Cifra
              titulo="En preventa"
              valor={String(enPreventa.length)}
              nota={
                enPreventa.length === 0
                  ? "Sin pedidos abiertos"
                  : `${enPreventa.reduce((n, l) => n + cupoRestante(l), 0)} bolsas libres`
              }
            />
            <Cifra
              titulo="Bolsas vendidas"
              valor={bolsas.toLocaleString("es-CO")}
              nota="Todos sus lotes"
            />
            <Cifra
              titulo="Le corresponde"
              valor={pesos(Math.round(vendido * (1 - COMISION_FUNDADOR)))}
              nota={`De ${pesos(vendido)}, menos ${COMISION_FUNDADOR * 100}% de comisión`}
            />
          </div>
        </section>

        <Link
          href="/panel/cafes/nuevo"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-espresso px-5 text-sm text-crema transition-colors hover:bg-cobre sm:w-auto"
        >
          Registrar un café
        </Link>
      </div>
    </Contenido>
  );
}

/* -------------------------------------------------------------------------
   Lo de hoy
   ------------------------------------------------------------------------- */

function SeccionHoy({
  alDia,
  paraTostarHoy,
  faltaPerfil,
  lotesIncompletos,
}: {
  alDia: boolean;
  paraTostarHoy: Lote[];
  faltaPerfil: { clave: string; titulo: string; detalle: string }[];
  lotesIncompletos: { lote: Lote; falta: { titulo: string }[] }[];
}) {
  if (alDia) {
    return (
      <Seccion titulo="Lo de hoy">
        <Aviso tono="bien">
          No tiene nada pendiente. Todo lo que depende de usted está completo.
        </Aviso>
      </Seccion>
    );
  }

  return (
    <Seccion
      titulo="Lo de hoy"
      descripcion="Mientras algo de esto siga pendiente, el café no sale en la tienda."
    >
      <ul className="space-y-2.5">
        {/* Primero lo que tiene fecha encima: un tueste sin declarar deja al
            comprador sin saber qué tan fresco está lo que ya pagó. */}
        {paraTostarHoy.map((lote) => (
          <TareaTueste key={lote.id} lote={lote} />
        ))}

        {faltaPerfil.map((r) => (
          <Tarea
            key={r.clave}
            texto={r.titulo}
            detalle={r.detalle}
            href="/panel/perfil"
            accion="Completar"
          />
        ))}

        {lotesIncompletos.map(({ lote, falta }) => (
          <Tarea
            key={lote.id}
            texto={lote.nombre || "Lote sin nombre"}
            detalle={`${falta.length} ${falta.length === 1 ? "dato pendiente" : "datos pendientes"}: ${falta.map((f) => f.titulo.toLowerCase()).join(", ")}.`}
            href={rutaLote(lote.id)}
            accion="Completar"
          />
        ))}
      </ul>
    </Seccion>
  );
}

/** Una tarea con su enlace, como fila tocable completa */
function Tarea({
  texto,
  detalle,
  href,
  accion,
}: {
  texto: string;
  detalle: string;
  href: string;
  accion: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-16 items-center gap-3 rounded-md border border-linea bg-hueso px-4 py-3 transition-colors hover:border-cobre"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-espresso">{texto}</span>
          <span className="mt-0.5 block text-xs leading-snug text-tinta-suave">
            {detalle}
          </span>
        </span>
        <span className="shrink-0 text-xs text-cobre">{accion}</span>
      </Link>
    </li>
  );
}

/**
 * La tarea que no es un enlace sino un botón.
 *
 * Declarar el tueste se puede hacer aquí mismo: es la acción más frecuente del
 * panel y obligar a entrar al lote para dar un clic no ayuda a nadie.
 */
function TareaTueste({ lote }: { lote: Lote }) {
  const { guardarLote } = usePanel();
  const dias = diasHasta(lote.fechaTuesteProgramada);

  return (
    <li className="rounded-md border border-oro/35 bg-oro-claro px-4 py-3.5">
      <p className="text-sm font-medium text-espresso">
        {lote.nombre || "Lote sin nombre"}
      </p>
      <p className="mt-0.5 text-xs leading-snug text-oro">
        {dias === 0
          ? "El tueste es hoy."
          : `El tueste estaba para hace ${Math.abs(dias)} ${Math.abs(dias) === 1 ? "día" : "días"}.`}{" "}
        Al declararlo empieza a correr el contador de frescura.
      </p>
      <Boton
        ancho
        tono="primario"
        className="mt-3"
        onClick={() => guardarLote(lote.id, parcheDe(lote, "tostado"))}
      >
        Declarar el tueste
      </Boton>
    </li>
  );
}

/* -------------------------------------------------------------------------
   Piezas
   ------------------------------------------------------------------------- */

function Cifra({
  titulo,
  valor,
  nota,
}: {
  titulo: string;
  valor: string;
  nota: string;
}) {
  return (
    <div className="rounded-lg border border-linea bg-crema p-3.5">
      <p className="versalita text-[0.6rem] text-tinta-suave">{titulo}</p>
      <p className="cifra titular mt-1.5 text-2xl leading-none text-espresso">
        {valor}
      </p>
      <p className="mt-1.5 text-[0.7rem] leading-snug text-tinta-suave">
        {nota}
      </p>
    </div>
  );
}

function FilaTueste({ lote }: { lote: Lote }) {
  const dias = diasHasta(lote.fechaTuesteProgramada);

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-b border-linea py-3.5 last:border-0">
      <div className="min-w-0">
        <Link
          href={rutaLote(lote.id)}
          className="truncate text-sm text-espresso transition-colors hover:text-cobre"
        >
          {lote.nombre || "Lote sin nombre"}
        </Link>
        <p className="mt-0.5 text-xs text-tinta-suave">
          {fechaLarga(lote.fechaTuesteProgramada)} ·{" "}
          {dias > 0
            ? `en ${dias} ${dias === 1 ? "día" : "días"}`
            : dias === 0
              ? "es hoy"
              : `atrasado ${Math.abs(dias)} ${Math.abs(dias) === 1 ? "día" : "días"}`}
        </p>
      </div>
      <InsigniaEstado estado={lote.estado} className="shrink-0" />
    </li>
  );
}
