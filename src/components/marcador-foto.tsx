/**
 * Marcador de fotografía.
 *
 * En la Fase 0 no hay fotos reales todavía. En lugar de dejar huecos grises,
 * cada café y cada finca reciben un tratamiento gráfico determinista derivado
 * de su slug, para que el catálogo pueda evaluarse visualmente completo.
 *
 * En la Fase 1 este componente se reemplaza por `next/image`. La fotografía es
 * el punto débil identificado en MODELO-DE-NEGOCIO.md, sección 6.8.
 */

const PALETAS = [
  { de: "#4a2f21", a: "#8a5233", grano: "#2d1b12" },
  { de: "#3d3323", a: "#7d6a44", grano: "#241d13" },
  { de: "#5a2f28", a: "#a8623a", grano: "#361a15" },
  { de: "#2f3d33", a: "#5d7a5f", grano: "#1c261f" },
  { de: "#4a3520", a: "#9a7b3f", grano: "#2b1e12" },
  { de: "#3a2a2f", a: "#7a5560", grano: "#221619" },
] as const;

function indicePorSemilla(semilla: string): number {
  let h = 0;
  for (let i = 0; i < semilla.length; i++) {
    h = (h * 31 + semilla.charCodeAt(i)) >>> 0;
  }
  return h % PALETAS.length;
}

export function MarcadorFoto({
  semilla,
  etiqueta,
  className = "",
  intensidad = 1,
}: {
  semilla: string;
  /** Iniciales de la finca o del lote */
  etiqueta: string;
  className?: string;
  /** Baja la presencia del motivo cuando el marcador va de fondo */
  intensidad?: number;
}) {
  const paleta = PALETAS[indicePorSemilla(semilla)];
  const id = `grano-${semilla.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <div
      className={`@container relative isolate overflow-hidden bg-tostado ${className}`}
      style={{
        backgroundImage: `linear-gradient(140deg, ${paleta.de} 0%, ${paleta.a} 100%)`,
      }}
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 size-full"
        style={{ opacity: 0.22 * intensidad }}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={id}
            width="56"
            height="56"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            <ellipse
              cx="18"
              cy="18"
              rx="7"
              ry="10.5"
              fill={paleta.grano}
              transform="rotate(-30 18 18)"
            />
            <ellipse
              cx="44"
              cy="42"
              rx="5"
              ry="7.5"
              fill={paleta.grano}
              transform="rotate(24 44 42)"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>

      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 30% 20%, rgb(255 255 255 / 0.18), transparent 60%)",
        }}
      />

      <span className="titular absolute inset-0 flex items-center justify-center text-[clamp(2rem,18cqw,5rem)] tracking-[0.08em] text-white/25 select-none">
        {etiqueta}
      </span>
    </div>
  );
}
