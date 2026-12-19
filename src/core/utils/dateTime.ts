export const COSTA_RICA_TIMEZONE = "America/Costa_Rica";
export const COSTA_RICA_LOCALE = "es-CR";

const toDate = (value: string | Date) =>
  value instanceof Date ? value : new Date(value);

export const formatDateCR = (value: string | Date) =>
  new Intl.DateTimeFormat(COSTA_RICA_LOCALE, {
    timeZone: COSTA_RICA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(toDate(value));

export const formatDateTimeCR = (value: string | Date) =>
  new Intl.DateTimeFormat(COSTA_RICA_LOCALE, {
    timeZone: COSTA_RICA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(toDate(value));

export const formatShortDateCR = (value: string | Date) =>
  new Intl.DateTimeFormat(COSTA_RICA_LOCALE, {
    timeZone: COSTA_RICA_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(toDate(value));

export const toDateOnlyCR = (value: string | Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: COSTA_RICA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(toDate(value));

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";

  return `${year}-${month}-${day}`;
};
