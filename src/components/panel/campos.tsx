"use client";

/**
 * Piezas de formulario del panel.
 *
 * Están aquí y no sueltas en cada vista para que todos los formularios del
 * productor se vean y se comporten igual: misma altura, mismo foco, mismo
 * lugar para el texto de ayuda.
 */

import { useId, useState } from "react";

/**
 * Altura mínima de 3rem (48 px) en todo lo que se toca: es la recomendación de
 * accesibilidad para el dedo, y aquí importa más que en un sitio cualquiera
 * porque se llena de pie, en el beneficiadero y a veces con sol encima.
 *
 * `text-base` en el teléfono no es un capricho de tamaño: por debajo de 16 px,
 * Safari en iOS hace zoom automático al enfocar un campo y descuadra la
 * pantalla. En escritorio baja a `text-sm`, donde el problema no existe.
 */
const BASE_CAMPO =
  "w-full min-h-12 rounded-md border border-linea-fuerte bg-crema px-3.5 py-3 text-base text-espresso transition-colors placeholder:text-tinta-suave/60 hover:border-cobre/50 focus:border-cobre focus:outline-none sm:text-sm";

/* -------------------------------------------------------------------------
   Contenedores
   ------------------------------------------------------------------------- */

export function Seccion({
  titulo,
  descripcion,
  children,
  accion,
}: {
  titulo: string;
  descripcion?: string;
  children: React.ReactNode;
  accion?: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-linea bg-crema">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-linea px-4 py-4 sm:px-6">
        <div>
          <h2 className="titular text-lg leading-tight">{titulo}</h2>
          {descripcion && (
            <p className="mt-1 max-w-2xl text-sm text-tinta-suave">
              {descripcion}
            </p>
          )}
        </div>
        {accion}
      </header>
      <div className="px-4 py-5 sm:px-6">{children}</div>
    </section>
  );
}

export function Rejilla({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}

export function Aviso({
  tono = "neutro",
  children,
}: {
  tono?: "neutro" | "atencion" | "bien";
  children: React.ReactNode;
}) {
  const tonos = {
    neutro: "border-linea-fuerte bg-hueso text-tostado",
    atencion: "border-oro/35 bg-oro-claro text-oro",
    bien: "border-verde/25 bg-verde-claro text-verde",
  } as const;

  return (
    <p className={`rounded-md border px-4 py-3 text-sm leading-relaxed ${tonos[tono]}`}>
      {children}
    </p>
  );
}

/* -------------------------------------------------------------------------
   Botones
   ------------------------------------------------------------------------- */

const TONOS_BOTON = {
  primario: "bg-espresso text-crema hover:bg-cobre",
  secundario:
    "border border-linea-fuerte bg-crema text-espresso hover:border-cobre hover:text-cobre",
  sutil: "text-tinta-suave hover:text-cobre",
} as const;

export function Boton({
  tono = "secundario",
  ancho = false,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tono?: keyof typeof TONOS_BOTON;
  /** Ocupa todo el ancho en el teléfono. Para la acción principal de una vista. */
  ancho?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
        ancho ? "w-full sm:w-auto" : ""
      } ${TONOS_BOTON[tono]} ${className}`}
    />
  );
}

/* -------------------------------------------------------------------------
   Campos
   ------------------------------------------------------------------------- */

function Etiqueta({
  htmlFor,
  texto,
  ayuda,
}: {
  htmlFor: string;
  texto: string;
  ayuda?: string;
}) {
  return (
    <div className="mb-1.5">
      <label htmlFor={htmlFor} className="versalita block text-tostado">
        {texto}
      </label>
      {ayuda && <p className="mt-1 text-xs text-tinta-suave">{ayuda}</p>}
    </div>
  );
}

export function Campo({
  etiqueta,
  valor,
  alCambiar,
  ayuda,
  sufijo,
  tipo = "text",
  ...resto
}: {
  etiqueta: string;
  valor: string | number;
  alCambiar: (valor: string) => void;
  ayuda?: string;
  sufijo?: string;
  tipo?: "text" | "number" | "date";
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type"
>) {
  const id = useId();
  return (
    <div>
      <Etiqueta htmlFor={id} texto={etiqueta} ayuda={ayuda} />
      <div className="relative">
        <input
          id={id}
          type={tipo}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          {...resto}
          className={`${BASE_CAMPO} ${tipo === "number" ? "cifra" : ""} ${sufijo ? "pr-14" : ""}`}
        />
        {sufijo && (
          <span className="absolute inset-y-0 right-3 flex items-center text-xs text-tinta-suave">
            {sufijo}
          </span>
        )}
      </div>
    </div>
  );
}

export function AreaTexto({
  etiqueta,
  valor,
  alCambiar,
  ayuda,
  filas = 4,
  ...resto
}: {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
  ayuda?: string;
  filas?: number;
} & Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "onChange" | "rows"
>) {
  const id = useId();
  return (
    <div>
      <Etiqueta htmlFor={id} texto={etiqueta} ayuda={ayuda} />
      <textarea
        id={id}
        rows={filas}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        {...resto}
        className={`${BASE_CAMPO} resize-y leading-relaxed`}
      />
    </div>
  );
}

export function Selector<T extends string>({
  etiqueta,
  valor,
  alCambiar,
  opciones,
  ayuda,
}: {
  etiqueta: string;
  valor: T;
  alCambiar: (valor: T) => void;
  opciones: { valor: T; texto: string }[];
  ayuda?: string;
}) {
  const id = useId();
  return (
    <div>
      <Etiqueta htmlFor={id} texto={etiqueta} ayuda={ayuda} />
      <select
        id={id}
        value={valor}
        onChange={(e) => alCambiar(e.target.value as T)}
        className={BASE_CAMPO}
      >
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Lista de textos cortos — variedades, notas de cata, métodos sugeridos */
export function Etiquetas({
  etiqueta,
  valores,
  alCambiar,
  ayuda,
  marcador = "Agregar y presionar Enter",
}: {
  etiqueta: string;
  valores: string[];
  alCambiar: (valores: string[]) => void;
  ayuda?: string;
  marcador?: string;
}) {
  const id = useId();
  const [borrador, setBorrador] = useState("");

  function agregar() {
    const texto = borrador.trim();
    if (!texto || valores.includes(texto)) {
      setBorrador("");
      return;
    }
    alCambiar([...valores, texto]);
    setBorrador("");
  }

  return (
    <div>
      <Etiqueta htmlFor={id} texto={etiqueta} ayuda={ayuda} />

      {valores.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {valores.map((v) => (
            <li
              key={v}
              className="inline-flex items-center gap-1.5 rounded-full border border-linea-fuerte bg-hueso py-1 pr-1 pl-3.5 text-sm text-tostado"
            >
              {v}
              <button
                type="button"
                onClick={() => alCambiar(valores.filter((x) => x !== v))}
                aria-label={`Quitar ${v}`}
                className="grid size-8 place-items-center rounded-full text-tinta-suave transition-colors hover:bg-pergamino hover:text-cobre"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          id={id}
          value={borrador}
          placeholder={marcador}
          onChange={(e) => setBorrador(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            agregar();
          }}
          className={BASE_CAMPO}
        />
        <Boton onClick={agregar} disabled={borrador.trim().length === 0}>
          Agregar
        </Boton>
      </div>
    </div>
  );
}

/** Párrafos de la historia de la finca, uno por caja */
export function Parrafos({
  etiqueta,
  valores,
  alCambiar,
  ayuda,
}: {
  etiqueta: string;
  valores: string[];
  alCambiar: (valores: string[]) => void;
  ayuda?: string;
}) {
  return (
    <div>
      <div className="mb-1.5">
        <p className="versalita text-tostado">{etiqueta}</p>
        {ayuda && <p className="mt-1 text-xs text-tinta-suave">{ayuda}</p>}
      </div>

      <div className="space-y-3">
        {valores.map((parrafo, i) => (
          <div key={i} className="relative">
            <textarea
              rows={4}
              value={parrafo}
              onChange={(e) =>
                alCambiar(valores.map((p, j) => (j === i ? e.target.value : p)))
              }
              placeholder={`Párrafo ${i + 1}`}
              className={`${BASE_CAMPO} resize-y leading-relaxed`}
            />
            <div className="mt-1 flex items-center justify-between">
              <span className="cifra text-xs text-tinta-suave">
                {parrafo.trim().length} caracteres
              </span>
              <button
                type="button"
                onClick={() => alCambiar(valores.filter((_, j) => j !== i))}
                className="text-xs text-tinta-suave transition-colors hover:text-cobre"
              >
                Quitar párrafo
              </button>
            </div>
          </div>
        ))}
      </div>

      <Boton className="mt-3" onClick={() => alCambiar([...valores, ""])}>
        Agregar párrafo
      </Boton>
    </div>
  );
}

/**
 * Barra fija de guardado.
 *
 * Aparece solo cuando hay cambios sin guardar: el caficultor no tiene que
 * buscar el botón al final de un formulario largo.
 *
 * En el teléfono se apoya justo encima de la barra de navegación —4 rem más el
 * área segura— porque si no, el botón de guardar queda debajo de ella y no se
 * puede tocar. En escritorio no hay barra inferior y se pega al borde.
 */
export function BarraGuardar({
  sucio,
  alGuardar,
  alDescartar,
}: {
  sucio: boolean;
  alGuardar: () => void;
  alDescartar: () => void;
}) {
  if (!sucio) return null;

  return (
    <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-4 mt-8 border-t border-linea bg-crema/97 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:bottom-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-tinta-suave">
          Tiene cambios sin guardar.
        </p>
        <div className="flex flex-1 gap-2 sm:flex-none">
          <Boton className="flex-1 sm:flex-none" onClick={alDescartar}>
            Descartar
          </Boton>
          <Boton
            tono="primario"
            className="flex-1 sm:flex-none"
            onClick={alGuardar}
          >
            Guardar
          </Boton>
        </div>
      </div>
    </div>
  );
}
