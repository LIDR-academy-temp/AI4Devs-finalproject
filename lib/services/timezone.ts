// Conversión entre la hora de pared de un negocio (su IANA timezone,
// p. ej. "America/Lima") y el instante UTC real que Postgres guarda. Se usa
// solo `Intl`, sin añadir una librería de timezones nueva: el runtime ya
// sabe convertir, solo hay que extraerlo con el truco estándar de comparar
// el mismo instante visto como UTC y visto en la zona de destino.

/**
 * Convierte una fecha+hora de pared ("YYYY-MM-DDTHH:mm:ss", sin offset,
 * interpretada como hora local del negocio) al instante UTC que representa.
 */
export function zonedTimeToUtc(dateTimeLocal: string, timeZone: string): Date {
  const naiveUtc = new Date(`${dateTimeLocal}Z`);
  // `toLocaleString` + `new Date(...)` reparsea como hora local DEL PROCESO,
  // no como UTC — pero aplicado a ambos lados con el mismo instante de
  // referencia, ese error se cancela en la resta y queda el offset real
  // entre UTC y `timeZone` para ese instante (incluye DST si lo hubiera).
  const offsetMs =
    new Date(naiveUtc.toLocaleString("en-US", { timeZone: "UTC" })).getTime() -
    new Date(naiveUtc.toLocaleString("en-US", { timeZone })).getTime();
  return new Date(naiveUtc.getTime() + offsetMs);
}

export interface ZonedParts {
  /** "YYYY-MM-DD" del día de calendario, en `timeZone`. */
  dateStr: string;
  /** 0 (domingo) a 6 (sábado), igual que `Date.prototype.getDay`. */
  dayOfWeek: number;
  hours: number;
  minutes: number;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Extrae fecha, día de la semana y hora de pared de un instante, vistos en `timeZone`. */
export function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));

  return {
    dateStr: `${map.year}-${map.month}-${map.day}`,
    dayOfWeek: WEEKDAYS.indexOf(map.weekday),
    // Algunos locales de Intl devuelven "24" para la medianoche con hour12: false.
    hours: map.hour === "24" ? 0 : Number(map.hour),
    minutes: Number(map.minute),
  };
}
