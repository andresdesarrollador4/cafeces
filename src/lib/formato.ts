/** Formateo para Colombia. Un solo lugar, para que nada quede inconsistente. */

const COP = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

/** $65.000 — sin el espacio que Intl inserta tras el signo */
export function pesos(valor: number): string {
  return COP.format(valor).replace(/\s| | /g, "");
}

const FECHA_LARGA = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const FECHA_CORTA = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
});

/** 20 de agosto de 2026 */
export function fechaLarga(iso: string): string {
  return FECHA_LARGA.format(new Date(iso));
}

/** 20 ago */
export function fechaCorta(iso: string): string {
  return FECHA_CORTA.format(new Date(iso)).replace(".", "");
}

/** 1.200 g → "1,2 kg" · 500 g → "500 g" */
export function gramaje(gramos: number): string {
  return gramos >= 1000
    ? `${(gramos / 1000).toLocaleString("es-CO")} kg`
    : `${gramos} g`;
}

/** Puntaje SCA con coma decimal: 86,5 */
export function puntaje(valor: number): string {
  return valor.toLocaleString("es-CO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}
