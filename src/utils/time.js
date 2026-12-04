export function pad2(n) {
  return String(n).padStart(2, "0");
}

export function parseHHMM(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return { h, m };
}

export function combineDateAndTime(dateStr, hhmm) {
  const { h, m } = parseHHMM(hhmm);
  const d = new Date(`${dateStr}T00:00:00`);
  d.setHours(h, m, 0, 0);
  return d;
}

export function toHHMM(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

export function isSameISODate(isoDateA, isoDateB) {
  return isoDateA === isoDateB;
}
  
/* ===== Zona horaria del negocio =====
 * La agenda y las reservas se expresan en la hora de la peluquería, no en la
 * del navegador (un celular con otra zona o un cambio de día UTC no debe mover
 * los turnos). Debe coincidir con BUSINESS_TZ del backend.
 */
export const BUSINESS_TZ = "America/Argentina/Cordoba";

function businessParts(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
}

/** "YYYY-MM-DD" de hoy en la zona del negocio. */
export function businessTodayISO(now = new Date()) {
  const p = businessParts(now);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
}

/** Minutos desde 00:00 de la hora actual en la zona del negocio. */
export function businessNowMinutes(now = new Date()) {
  const p = businessParts(now);
  return p.hour * 60 + p.minute;
}

/** "HH:mm" de un instante en la zona del negocio. */
export function businessHHMM(dateLike) {
  const p = businessParts(dateLike instanceof Date ? dateLike : new Date(dateLike));
  return `${pad2(p.hour)}:${pad2(p.minute)}`;
}

/**
 * Instante (Date) que corresponde a dateStr + hh:mm en la zona del negocio,
 * independiente de la zona del navegador.
 */
export function businessDateTime(dateStr, hhmm) {
  const [y, mo, d] = String(dateStr).split("-").map(Number);
  const { h, m } = parseHHMM(hhmm);
  const guess = Date.UTC(y, mo - 1, d, h, m, 0, 0);
  // Diferencia entre la hora "de pared" del negocio y UTC en ese instante.
  const p = businessParts(new Date(guess));
  const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return new Date(guess - (asUTC - guess));
}
