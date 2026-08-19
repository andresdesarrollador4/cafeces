import type { Metadata } from "next";
import Link from "next/link";
import { lotesPublicados } from "@/lib/datos";
import { precioDesde, preventaAbierta, PUNTAJE_MINIMO } from "@/lib/negocio";
import { TarjetaCafe } from "@/components/tarjeta-cafe";
import type { Lote } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Catálogo de cafés de especialidad",
  description:
    "Todos los cafés de especialidad del catálogo, con puntaje SCA visible, carta de cata verificada y fecha de tostión. Selección Origen y Selección Reserva.",
};

const FILTROS_NIVEL = [
  { valor: "", texto: "Todos" },
  { valor: "origen", texto: "Selección Origen" },
  { valor: "reserva", texto: "Selección Reserva" },
];

const FILTROS_ESTADO = [
  { valor: "", texto: "Todos" },
  { valor: "preventa", texto: "En preventa" },
  { valor: "tostado", texto: "Listos para despacho" },
];

const ORDENES = [
  { valor: "", texto: "Destacados" },
  { valor: "puntaje", texto: "Mayor puntaje" },
  { valor: "precio-asc", texto: "Menor precio" },
  { valor: "precio-desc", texto: "Mayor precio" },
];

function construirUrl(
  actual: { nivel?: string; estado?: string; orden?: string },
  cambio: Record<string, string>,
): string {
  const params = new URLSearchParams();
  const combinado = { ...actual, ...cambio };
  for (const [clave, valor] of Object.entries(combinado)) {
    if (valor) params.set(clave, valor);
  }
  const cadena = params.toString();
  return cadena ? `/cafes?${cadena}` : "/cafes";
}

function Grupo({
  titulo,
  opciones,
  activo,
  clave,
  actual,
}: {
  titulo: string;
  opciones: { valor: string; texto: string }[];
  activo: string;
  clave: string;
  actual: { nivel?: string; estado?: string; orden?: string };
}) {
  return (
    <div>
      <p className="versalita text-tinta-suave">{titulo}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map((o) => {
          const seleccionado = activo === o.valor;
          return (
            <Link
              key={o.valor || "todos"}
              href={construirUrl(actual, { [clave]: o.valor })}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                seleccionado
                  ? "border-espresso bg-espresso text-crema"
                  : "border-linea-fuerte text-tostado hover:border-cobre hover:text-cobre"
              }`}
            >
              {o.texto}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default async function Catalogo({ searchParams }: PageProps<"/cafes">) {
  const params = await searchParams;
  const leer = (v: string | string[] | undefined) =>
    typeof v === "string" ? v : "";

  const actual = {
    nivel: leer(params.nivel),
    estado: leer(params.estado),
    orden: leer(params.orden),
  };

  let resultado: Lote[] = lotesPublicados();

  if (actual.nivel) {
    resultado = resultado.filter((l) => l.nivel === actual.nivel);
  }
  if (actual.estado === "preventa") {
    resultado = resultado.filter(preventaAbierta);
  } else if (actual.estado === "tostado") {
    resultado = resultado.filter((l) => l.fechaTuesteDeclarada !== null);
  }

  switch (actual.orden) {
    case "puntaje":
      resultado = [...resultado].sort(
        (a, b) => b.carta.puntaje - a.carta.puntaje,
      );
      break;
    case "precio-asc":
      resultado = [...resultado].sort(
        (a, b) => precioDesde(a) - precioDesde(b),
      );
      break;
    case "precio-desc":
      resultado = [...resultado].sort(
        (a, b) => precioDesde(b) - precioDesde(a),
      );
      break;
    default:
      resultado = [...resultado].sort((a, b) => {
        const pa = preventaAbierta(a) ? 0 : 1;
        const pb = preventaAbierta(b) ? 0 : 1;
        return pa - pb || b.carta.puntaje - a.carta.puntaje;
      });
  }

  const hayFiltros = Boolean(actual.nivel || actual.estado || actual.orden);

  return (
    <>
      <header className="border-b border-linea bg-hueso papel">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="versalita text-cobre">Catálogo</p>
          <h1 className="titular mt-2 text-[clamp(2.25rem,5vw,3.5rem)]">
            Cafés de especialidad
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-tostado">
            Todos con puntaje mínimo de {PUNTAJE_MINIMO} SCA y carta de cata
            verificada antes de publicar. El puntaje va visible en cada café —
            el nivel ubica, el número prueba.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-start gap-x-10 gap-y-6 border-b border-linea pb-8">
          <Grupo
            titulo="Nivel"
            opciones={FILTROS_NIVEL}
            activo={actual.nivel}
            clave="nivel"
            actual={actual}
          />
          <Grupo
            titulo="Disponibilidad"
            opciones={FILTROS_ESTADO}
            activo={actual.estado}
            clave="estado"
            actual={actual}
          />
          <Grupo
            titulo="Ordenar por"
            opciones={ORDENES}
            activo={actual.orden}
            clave="orden"
            actual={actual}
          />
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-sm text-tinta-suave">
            <span className="cifra">{resultado.length}</span>{" "}
            {resultado.length === 1 ? "café" : "cafés"} en el catálogo
          </p>
          {hayFiltros && (
            <Link
              href="/cafes"
              className="text-sm text-cobre underline underline-offset-4 hover:text-espresso"
            >
              Limpiar filtros
            </Link>
          )}
        </div>

        {resultado.length === 0 ? (
          <div className="mt-10 rounded-lg border border-dashed border-linea-fuerte bg-hueso px-6 py-16 text-center">
            <p className="titular text-xl">No hay cafés con esos criterios</p>
            <p className="mt-2 text-sm text-tinta-suave">
              El catálogo es pequeño por diseño: solo entra café verificado.
            </p>
            <Link
              href="/cafes"
              className="mt-6 inline-block rounded-md border border-linea-fuerte px-5 py-2.5 text-sm text-tostado hover:border-cobre hover:text-cobre"
            >
              Ver todo el catálogo
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resultado.map((lote) => (
              <TarjetaCafe key={lote.id} lote={lote} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
