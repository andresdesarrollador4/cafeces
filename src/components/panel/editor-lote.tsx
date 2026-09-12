"use client";

/**
 * Editor de un lote, en pasos.
 *
 * Antes era una sola página con veintiocho campos y casi ocho pantallas de
 * desplazamiento en un teléfono. Pedirle eso a un caficultor de pie en el
 * beneficiadero es pedirle que abandone a la mitad, y un lote a medio llenar no
 * sale a la tienda.
 *
 * Ahora hay un resumen y cuatro pasos. El resumen responde lo único que importa
 * de entrada —en qué estado está el café y qué le falta— y cada paso es un tema
 * que cabe en una pantalla y se guarda solo:
 *
 *     El café · La carta de cata · Presentaciones y precios · Cupo y tueste
 *
 * El paso viaja en `?paso=`, igual que el lote viaja en `?id=`, porque el panel
 * se exporta como sitio estático para el APK y no puede haber una página por
 * lote ni por paso. Una sola ruta los sirve todos.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { CartaDeCata, FuenteCarta, Lote, Presentacion } from "@/lib/tipos";
import {
  estaPublicado,
  nivelPorPuntaje,
  nombreNivel,
  pendientesDelCaficultor,
  PUNTAJE_MINIMO,
  PUNTAJE_RESERVA,
  requisitosDelLote,
  type Requisito,
} from "@/lib/negocio";
import { desdeValorFecha, puntaje as fmtPuntaje, valorFecha } from "@/lib/formato";
import { rutaLote, tienePaginaPublica } from "@/lib/almacen-panel";
import { TarjetaCafe } from "@/components/tarjeta-cafe";
import { BarraCupo } from "@/components/cupo";
import { InsigniaEstado } from "@/components/insignias";
import { Contenido, TituloPanel } from "./cascaron";
import {
  AreaTexto,
  Aviso,
  BarraGuardar,
  Boton,
  Campo,
  Etiquetas,
  Rejilla,
  Seccion,
  Selector,
} from "./campos";
import { CajaEstado } from "./estado-lote";
import { usePanel } from "./sesion";

const FUENTES: { valor: FuenteCarta; texto: string }[] = [
  { valor: "q_grader", texto: "Catador Q Grader certificado" },
  { valor: "laboratorio_cooperativa", texto: "Laboratorio de cooperativa" },
  { valor: "almacafe", texto: "Almacafé · FNC" },
  { valor: "aliado_plataforma", texto: "Laboratorio aliado de CAFETEANDO" },
];

const ATRIBUTOS = [
  { campo: "fragancia", etiqueta: "Fragancia" },
  { campo: "sabor", etiqueta: "Sabor" },
  { campo: "acidez", etiqueta: "Acidez" },
  { campo: "cuerpo", etiqueta: "Cuerpo" },
  { campo: "balance", etiqueta: "Balance" },
] as const satisfies readonly { campo: keyof CartaDeCata; etiqueta: string }[];

/* -------------------------------------------------------------------------
   Los pasos

   Cada uno agrupa los requisitos de `negocio.ts` que le corresponden, y de ahí
   sale solo el «le falta un dato» del resumen. Las reglas no se repiten aquí:
   se leen de donde ya viven.
   ------------------------------------------------------------------------- */

const PASOS = [
  {
    clave: "cafe",
    titulo: "El café",
    resumen: "Nombre, cómo lo benefició, variedad, proceso y altura",
    requisitos: ["nombre", "origen"],
    icono: "M5 4h8a3 3 0 0 1 0 6h-1M5 4v8a4 4 0 0 0 4 4a4 4 0 0 0 4-4v-2M4 18h12",
  },
  {
    clave: "cata",
    titulo: "La carta de cata",
    resumen: "Puntaje, quién catató, notas y atributos",
    requisitos: ["carta", "notas"],
    icono: "M10 2.5 12.2 7l5 .7-3.6 3.5.9 5-4.5-2.4L5.5 16.2l.9-5L2.8 7.7l5-.7z",
  },
  {
    clave: "precios",
    titulo: "Presentaciones y precios",
    resumen: "En qué tamaños lo vende y a cuánto",
    requisitos: ["presentaciones"],
    icono: "M3 7h14v9H3zM3 7l2-3h10l2 3M8 11h4",
  },
  {
    clave: "preventa",
    titulo: "Cupo y fecha de tueste",
    resumen: "Cuántas bolsas y qué día enciende el tostador",
    requisitos: ["preventa"],
    icono: "M4 5h12v11H4zM4 8h12M7 3v3M13 3v3",
  },
] as const;

type ClavePaso = (typeof PASOS)[number]["clave"];

function esClavePaso(valor: string | null): valor is ClavePaso {
  return PASOS.some((p) => p.clave === valor);
}

/** Los requisitos del lote que le tocan a un paso */
function requisitosDelPaso(lote: Lote, clave: ClavePaso): Requisito[] {
  const paso = PASOS.find((p) => p.clave === clave);
  if (!paso) return [];
  const suyos: readonly string[] = paso.requisitos;
  return requisitosDelLote(lote).filter((r) => suyos.includes(r.clave));
}

/* -------------------------------------------------------------------------
   Entrada
   ------------------------------------------------------------------------- */

/**
 * Toma el lote de `?id=` y el paso de `?paso=`.
 *
 * La lectura de la consulta vive aquí y no dentro de los formularios para que
 * estos sigan siendo componentes a los que se les pasa un lote, y no dependan
 * de la ruta.
 */
export function EditorLoteDesdeRuta() {
  const consulta = useSearchParams();
  const { lote } = usePanel();

  const loteId = consulta.get("id");
  const paso = consulta.get("paso");
  const actual = loteId ? lote(loteId) : undefined;

  if (!loteId || !actual) {
    return (
      <Contenido>
        <TituloPanel titulo="Ese café no existe" />
        <div className="mt-8 max-w-xl">
          <Aviso tono="atencion">
            No encontramos el lote.{" "}
            <Link href="/panel/cafes" className="underline">
              Volver a mis cafés
            </Link>
            .
          </Aviso>
        </div>
      </Contenido>
    );
  }

  if (esClavePaso(paso)) {
    return <VistaPaso key={`${loteId}-${paso}`} inicial={actual} paso={paso} />;
  }

  return <ResumenDelLote lote={actual} />;
}

/* -------------------------------------------------------------------------
   Resumen — la primera pantalla del lote
   ------------------------------------------------------------------------- */

function ResumenDelLote({ lote }: { lote: Lote }) {
  const { guardarLote } = usePanel();
  const faltan = pendientesDelCaficultor(requisitosDelLote(lote)).length;

  return (
    <Contenido>
      <div className="border-b border-linea pb-5">
        <Link
          href="/panel/cafes"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm text-tinta-suave transition-colors hover:text-cobre"
        >
          <svg
            viewBox="0 0 20 20"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11.5 5 6.5 10l5 5" />
          </svg>
          Mis cafés
        </Link>

        <h1 className="titular mt-2 text-[clamp(1.5rem,6vw,2.25rem)] leading-tight">
          {lote.nombre || "Lote sin nombre"}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <InsigniaEstado estado={lote.estado} />
          {estaPublicado(lote) && tienePaginaPublica(lote) && (
            <Link
              href={`/cafes/${lote.slug}`}
              className="inline-flex min-h-10 items-center rounded-md border border-linea-fuerte px-3 text-sm text-tostado transition-colors hover:border-cobre hover:text-cobre"
            >
              Ver en la tienda
            </Link>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {/* Lo primero es la acción, no el formulario: casi siempre que se abre
            un lote es para mover su estado, no para corregir una palabra. */}
        <CajaEstado
          lote={lote}
          alAplicar={(parche) => guardarLote(lote.id, parche)}
        />

        <section>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="titular text-lg leading-tight">Los datos del café</h2>
            <p className="text-sm text-tinta-suave">
              {faltan === 0
                ? "Todo completo."
                : `Faltan ${faltan} ${faltan === 1 ? "dato" : "datos"}.`}
            </p>
          </div>

          <ul className="space-y-2.5">
            {PASOS.map((paso) => (
              <li key={paso.clave}>
                <FilaPaso lote={lote} paso={paso} />
              </li>
            ))}
          </ul>
        </section>

        <Seccion
          titulo="Así se ve en el catálogo"
          descripcion="La misma tarjeta que aparece en la portada y en el listado de cafés."
        >
          <div className="max-w-sm">
            <TarjetaCafe lote={lote} />
          </div>
          <div className="mt-5">
            {estaPublicado(lote) ? (
              <Aviso tono="bien">
                Con este estado el café es visible para el comprador.
              </Aviso>
            ) : (
              <Aviso tono="atencion">
                Esta es una vista previa. El café todavía no aparece en la
                tienda.
              </Aviso>
            )}
          </div>
        </Seccion>
      </div>
    </Contenido>
  );
}

/** Una línea del índice de pasos, con lo que le falta a ese tema */
function FilaPaso({
  lote,
  paso,
}: {
  lote: Lote;
  paso: (typeof PASOS)[number];
}) {
  const faltan = pendientesDelCaficultor(
    requisitosDelPaso(lote, paso.clave),
  ).length;
  const completo = faltan === 0;

  return (
    <Link
      href={`${rutaLote(lote.id)}&paso=${paso.clave}`}
      className="flex min-h-16 items-center gap-3.5 rounded-lg border border-linea bg-crema px-4 py-3.5 transition-colors hover:border-cobre"
    >
      <span
        aria-hidden="true"
        className={`grid size-10 shrink-0 place-items-center rounded-full ${
          completo ? "bg-verde-claro text-verde" : "bg-oro-claro text-oro"
        }`}
      >
        {completo ? (
          <svg
            viewBox="0 0 20 20"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 10.5 8.5 14 15 6.5" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 20 20"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={paso.icono} />
          </svg>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-espresso">
          {paso.titulo}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-tinta-suave">
          {completo
            ? paso.resumen
            : `Le falta ${faltan} ${faltan === 1 ? "dato" : "datos"}`}
        </span>
      </span>

      <svg
        viewBox="0 0 20 20"
        className="size-4 shrink-0 text-tinta-suave"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 5l5 5-5 5" />
      </svg>
    </Link>
  );
}

/* -------------------------------------------------------------------------
   Un paso
   ------------------------------------------------------------------------- */

function VistaPaso({ inicial, paso }: { inicial: Lote; paso: ClavePaso }) {
  const { guardarLote } = usePanel();
  const [datos, setDatos] = useState<Lote>(inicial);

  const definicion = PASOS.find((p) => p.clave === paso)!;
  const indice = PASOS.findIndex((p) => p.clave === paso);
  const sucio = JSON.stringify(datos) !== JSON.stringify(inicial);

  function cambiar<C extends keyof Lote>(campo: C, valor: Lote[C]) {
    setDatos((d) => ({ ...d, [campo]: valor }));
  }

  function cambiarCarta<C extends keyof CartaDeCata>(
    campo: C,
    valor: CartaDeCata[C],
  ) {
    setDatos((d) => ({ ...d, carta: { ...d.carta, [campo]: valor } }));
  }

  /** El nivel del catálogo se deriva del puntaje, nunca se escoge a mano */
  function cambiarPuntaje(valor: number) {
    setDatos((d) => ({
      ...d,
      nivel: nivelPorPuntaje(valor),
      carta: { ...d.carta, puntaje: valor },
    }));
  }

  function cambiarPresentacion(i: number, parche: Partial<Presentacion>) {
    cambiar(
      "presentaciones",
      datos.presentaciones.map((p, j) => (j === i ? { ...p, ...parche } : p)),
    );
  }

  return (
    <Contenido>
      <div className="border-b border-linea pb-5">
        <Link
          href={rutaLote(inicial.id)}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm text-tinta-suave transition-colors hover:text-cobre"
        >
          <svg
            viewBox="0 0 20 20"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11.5 5 6.5 10l5 5" />
          </svg>
          {inicial.nombre || "Lote sin nombre"}
        </Link>

        <p className="versalita mt-2 text-tinta-suave">
          Paso {indice + 1} de {PASOS.length}
        </p>
        <h1 className="titular mt-1 text-[clamp(1.5rem,6vw,2.25rem)] leading-tight">
          {definicion.titulo}
        </h1>
      </div>

      <div className="mt-6 space-y-5">
        {paso === "cafe" && (
          <PasoCafe datos={datos} cambiar={cambiar} />
        )}
        {paso === "cata" && (
          <PasoCata
            datos={datos}
            cambiarCarta={cambiarCarta}
            cambiarPuntaje={cambiarPuntaje}
          />
        )}
        {paso === "precios" && (
          <PasoPrecios
            datos={datos}
            cambiar={cambiar}
            cambiarPresentacion={cambiarPresentacion}
          />
        )}
        {paso === "preventa" && (
          <PasoPreventa datos={datos} cambiar={cambiar} />
        )}

        <FaltantesDelPaso lote={datos} paso={paso} />

        <NavegacionDePasos loteId={inicial.id} indice={indice} sucio={sucio} />
      </div>

      <BarraGuardar
        sucio={sucio}
        alGuardar={() => guardarLote(inicial.id, datos)}
        alDescartar={() => setDatos(inicial)}
      />
    </Contenido>
  );
}

/** Lo que le falta a este paso, al pie y no al principio */
function FaltantesDelPaso({ lote, paso }: { lote: Lote; paso: ClavePaso }) {
  const faltan = pendientesDelCaficultor(requisitosDelPaso(lote, paso));

  if (faltan.length === 0) {
    return <Aviso tono="bien">Este paso está completo.</Aviso>;
  }

  return (
    <div className="rounded-lg border border-oro/35 bg-oro-claro px-4 py-4">
      <p className="text-sm font-medium text-oro">
        Para que el café salga en la tienda todavía falta:
      </p>
      <ul className="mt-2 space-y-1.5">
        {faltan.map((r) => (
          <li key={r.clave} className="text-sm leading-relaxed text-oro">
            <strong className="font-semibold">{r.titulo}.</strong> {r.detalle}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ir al paso anterior o al siguiente sin pasar por el resumen */
function NavegacionDePasos({
  loteId,
  indice,
  sucio,
}: {
  loteId: string;
  indice: number;
  sucio: boolean;
}) {
  const anterior = PASOS[indice - 1];
  const siguiente = PASOS[indice + 1];

  return (
    <nav
      // Con cambios sin guardar, la barra de guardado ocupa el pie: se baja
      // esta navegación para no encimarle dos cosas al pulgar.
      className={`flex gap-2.5 ${sucio ? "pb-4" : ""}`}
      aria-label="Pasos del lote"
    >
      {anterior ? (
        <Link
          href={`${rutaLote(loteId)}&paso=${anterior.clave}`}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-md border border-linea-fuerte px-4 text-sm text-tostado transition-colors hover:border-cobre hover:text-cobre"
        >
          {anterior.titulo}
        </Link>
      ) : (
        <span className="flex-1" />
      )}

      {siguiente ? (
        <Link
          href={`${rutaLote(loteId)}&paso=${siguiente.clave}`}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-md bg-espresso px-4 text-center text-sm text-crema transition-colors hover:bg-cobre"
        >
          {siguiente.titulo}
        </Link>
      ) : (
        <Link
          href={rutaLote(loteId)}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-md bg-espresso px-4 text-sm text-crema transition-colors hover:bg-cobre"
        >
          Terminar
        </Link>
      )}
    </nav>
  );
}

/* -------------------------------------------------------------------------
   Los cuatro formularios
   ------------------------------------------------------------------------- */

function PasoCafe({
  datos,
  cambiar,
}: {
  datos: Lote;
  cambiar: <C extends keyof Lote>(campo: C, valor: Lote[C]) => void;
}) {
  return (
    <Seccion
      titulo="Lo que el comprador lee"
      descripcion="La descripción es suya: cuente cómo lo benefició."
    >
      <Campo
        etiqueta="Nombre del lote"
        valor={datos.nombre}
        alCambiar={(v) => cambiar("nombre", v)}
      />

      <div className="mt-5">
        <AreaTexto
          etiqueta="Descripción"
          valor={datos.descripcion}
          filas={5}
          ayuda="Cómo recolectó, cómo fermentó, cómo secó. Dos o tres frases concretas valen más que un párrafo de adjetivos."
          alCambiar={(v) => cambiar("descripcion", v)}
        />
      </div>

      <div className="mt-5">
        <Rejilla>
          <Campo
            etiqueta="Variedad"
            valor={datos.variedad}
            alCambiar={(v) => cambiar("variedad", v)}
          />
          <Campo
            etiqueta="Proceso"
            valor={datos.proceso}
            alCambiar={(v) => cambiar("proceso", v)}
          />
          <Campo
            etiqueta="Altura del lote"
            tipo="number"
            sufijo="msnm"
            inputMode="numeric"
            valor={datos.altitudMsnm}
            alCambiar={(v) => cambiar("altitudMsnm", Number(v) || 0)}
          />
          <Campo
            etiqueta="Perfil de tostión"
            valor={datos.perfilTostion}
            ayuda="Claro, medio-claro, medio…"
            alCambiar={(v) => cambiar("perfilTostion", v)}
          />
        </Rejilla>
      </div>

      <div className="mt-5">
        <Etiquetas
          etiqueta="Métodos de preparación sugeridos"
          valores={datos.metodosSugeridos}
          ayuda="V60, prensa francesa, moka, greca… van en la ficha del producto."
          alCambiar={(v) => cambiar("metodosSugeridos", v)}
        />
      </div>
    </Seccion>
  );
}

function PasoCata({
  datos,
  cambiarCarta,
  cambiarPuntaje,
}: {
  datos: Lote;
  cambiarCarta: <C extends keyof CartaDeCata>(
    campo: C,
    valor: CartaDeCata[C],
  ) => void;
  cambiarPuntaje: (valor: number) => void;
}) {
  return (
    <>
      <Seccion
        titulo="El puntaje y quién lo dio"
        descripcion="Es la prueba de que el café es de especialidad. Sin ella el lote no entra al catálogo."
      >
        <Rejilla>
          <Campo
            etiqueta="Puntaje SCA"
            tipo="number"
            step="0.25"
            min={0}
            max={100}
            inputMode="decimal"
            valor={datos.carta.puntaje}
            ayuda={`Mínimo ${PUNTAJE_MINIMO} para entrar; desde ${PUNTAJE_RESERVA} es Selección Reserva.`}
            alCambiar={(v) => cambiarPuntaje(Number(v) || 0)}
          />
          <Selector
            etiqueta="Quién catató"
            valor={datos.carta.fuente}
            opciones={FUENTES}
            alCambiar={(v) => cambiarCarta("fuente", v)}
          />
          <Campo
            etiqueta="Laboratorio o catador"
            valor={datos.carta.entidad}
            placeholder="Andrés Villegas · Q Grader #4821"
            ayuda="Con nombre y número si lo tiene: es lo que el equipo verifica."
            alCambiar={(v) => cambiarCarta("entidad", v)}
          />
          <Campo
            etiqueta="Fecha de la cata"
            tipo="date"
            valor={valorFecha(datos.carta.fecha)}
            alCambiar={(v) => cambiarCarta("fecha", desdeValorFecha(v))}
          />
        </Rejilla>

        <div className="mt-6">
          <Aviso tono={datos.carta.puntaje >= PUNTAJE_MINIMO ? "bien" : "atencion"}>
            {datos.carta.puntaje >= PUNTAJE_MINIMO ? (
              <>
                Con {fmtPuntaje(datos.carta.puntaje)} puntos este lote entra como{" "}
                <strong>{nombreNivel(datos.nivel)}</strong>. El nivel lo calcula
                el sistema a partir del puntaje: no se escoge.
              </>
            ) : (
              <>
                Con menos de {PUNTAJE_MINIMO} puntos el lote no puede publicarse.
                Es el piso del catálogo y no tiene excepciones.
              </>
            )}
          </Aviso>
        </div>
      </Seccion>

      <Seccion
        titulo="Notas de cata"
        descripcion="Son la línea de sabor que aparece en la tarjeta del catálogo."
      >
        <Etiquetas
          etiqueta="Notas"
          valores={datos.carta.notas}
          ayuda="Panela, mandarina, jazmín…"
          alCambiar={(v) => cambiarCarta("notas", v)}
        />
      </Seccion>

      <Seccion
        titulo="Atributos de la carta"
        descripcion="Los cinco puntajes por atributo, de 0 a 10, tal como los dio el catador."
      >
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {ATRIBUTOS.map((a) => (
            <Campo
              key={a.campo}
              etiqueta={a.etiqueta}
              tipo="number"
              step="0.25"
              min={0}
              max={10}
              inputMode="decimal"
              valor={datos.carta[a.campo] as number}
              alCambiar={(v) => cambiarCarta(a.campo, Number(v) || 0)}
            />
          ))}
        </div>
      </Seccion>
    </>
  );
}

function PasoPrecios({
  datos,
  cambiar,
  cambiarPresentacion,
}: {
  datos: Lote;
  cambiar: <C extends keyof Lote>(campo: C, valor: Lote[C]) => void;
  cambiarPresentacion: (i: number, parche: Partial<Presentacion>) => void;
}) {
  return (
    <Seccion
      titulo="En qué tamaños lo vende"
      descripcion="Usted fija el precio. La plataforma cobra su comisión sobre él, no lo define."
    >
      {datos.presentaciones.length === 0 ? (
        <Aviso tono="atencion">
          Todavía no tiene presentaciones. Agregue al menos una con su precio.
        </Aviso>
      ) : (
        <ul className="space-y-3">
          {datos.presentaciones.map((p, i) => (
            <li
              key={i}
              className="rounded-md border border-linea bg-hueso p-4"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <Selector
                  etiqueta="Molienda"
                  valor={p.tipo}
                  opciones={[
                    { valor: "grano" as const, texto: "En grano" },
                    { valor: "molido" as const, texto: "Molido" },
                  ]}
                  alCambiar={(v) => cambiarPresentacion(i, { tipo: v })}
                />
                <Campo
                  etiqueta="Contenido"
                  tipo="number"
                  sufijo="g"
                  min={0}
                  inputMode="numeric"
                  valor={p.gramos}
                  alCambiar={(v) =>
                    cambiarPresentacion(i, { gramos: Number(v) || 0 })
                  }
                />
                <Campo
                  etiqueta="Precio"
                  tipo="number"
                  step="1000"
                  min={0}
                  inputMode="numeric"
                  valor={p.precio}
                  alCambiar={(v) =>
                    cambiarPresentacion(i, { precio: Number(v) || 0 })
                  }
                />
              </div>
              <Boton
                className="mt-3"
                onClick={() =>
                  cambiar(
                    "presentaciones",
                    datos.presentaciones.filter((_, j) => j !== i),
                  )
                }
              >
                Quitar esta presentación
              </Boton>
            </li>
          ))}
        </ul>
      )}

      <Boton
        ancho
        className="mt-4"
        onClick={() =>
          cambiar("presentaciones", [
            ...datos.presentaciones,
            { tipo: "grano", gramos: 250, precio: 0 },
          ])
        }
      >
        Agregar presentación
      </Boton>

      <p className="mt-4 text-xs leading-relaxed text-tinta-suave">
        El molido se muele al despachar y su ventana de frescura es más corta que
        la del grano. Ofrecer molido es opcional.
      </p>
    </Seccion>
  );
}

function PasoPreventa({
  datos,
  cambiar,
}: {
  datos: Lote;
  cambiar: <C extends keyof Lote>(campo: C, valor: Lote[C]) => void;
}) {
  return (
    <Seccion
      titulo="Cuánto y cuándo"
      descripcion="De aquí sale toda la promesa de frescura del sitio."
    >
      <Rejilla>
        <Campo
          etiqueta="Cupo del lote"
          tipo="number"
          sufijo="bolsas"
          min={0}
          inputMode="numeric"
          valor={datos.cupoBolsas}
          ayuda="Lo que alcanza a tostar y empacar para esa fecha. Prometer de más es la única forma segura de quedar mal."
          alCambiar={(v) => cambiar("cupoBolsas", Number(v) || 0)}
        />
        <Campo
          etiqueta="Fecha de tueste programada"
          tipo="date"
          valor={valorFecha(datos.fechaTuesteProgramada)}
          ayuda="Es la fecha que ve el comprador al pagar por adelantado."
          alCambiar={(v) => cambiar("fechaTuesteProgramada", desdeValorFecha(v))}
        />
      </Rejilla>

      <div className="mt-5">
        <BarraCupo lote={datos} />
      </div>
    </Seccion>
  );
}
