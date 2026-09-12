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

/* -------------------------------------------------------------------------
   Fechas en formularios

   `<input type="date">` habla yyyy-mm-dd en hora local; el modelo guarda ISO.
   Se convierte con getFullYear/getMonth/getDate y no con toISOString, porque
   en Colombia (UTC-5) el corte de UTC cambiaría el día.
   ------------------------------------------------------------------------- */

/** ISO → "2026-09-20", listo para un input de fecha */
export function valorFecha(iso: string): string {
  const f = new Date(iso);
  if (Number.isNaN(f.getTime())) return "";
  const mes = String(f.getMonth() + 1).padStart(2, "0");
  const dia = String(f.getDate()).padStart(2, "0");
  return `${f.getFullYear()}-${mes}-${dia}`;
}

/** "2026-09-20" → ISO al mediodía local, como el resto de las fechas del modelo */
export function desdeValorFecha(valor: string): string {
  const [ano, mes, dia] = valor.split("-").map(Number);
  if (!ano || !mes || !dia) return "";
  return new Date(ano, mes - 1, dia, 12).toISOString();
}

/** ISO de hoy al mediodía local */
export function hoyISO(): string {
  const f = new Date();
  return new Date(f.getFullYear(), f.getMonth(), f.getDate(), 12).toISOString();
}
