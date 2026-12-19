import dayjs, { type Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export const COSTA_RICA_TIMEZONE = "America/Costa_Rica";
export const COSTA_RICA_LOCALE = "es-CR";

const toDate = (value: string | Date) => {
  if (value instanceof Date) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T12:00:00Z`);
  }
  const utcDateTime =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(value)
      ? `${value}Z`
      : value;
  return new Date(utcDateTime);
};

export const dayjsInCostaRica = (
  value: string | Date | null | undefined,
): Dayjs => {
  if (value == null || value === "") {
    return dayjs("").tz(COSTA_RICA_TIMEZONE);
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return dayjs.tz(value, COSTA_RICA_TIMEZONE);
  }
  return dayjs(toDate(value)).tz(COSTA_RICA_TIMEZONE);
};

export const formatDateCR = (
  value: string | Date,
  locale = COSTA_RICA_LOCALE,
) =>
  new Intl.DateTimeFormat(locale, {
    timeZone: COSTA_RICA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(toDate(value));

export const formatDateTimeCR = (
  value: string | Date,
  locale = COSTA_RICA_LOCALE,
) =>
  new Intl.DateTimeFormat(locale, {
    timeZone: COSTA_RICA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(toDate(value));

export const formatShortDateCR = (
  value: string | Date,
  locale = COSTA_RICA_LOCALE,
) =>
  new Intl.DateTimeFormat(locale, {
    timeZone: COSTA_RICA_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(toDate(value));

export const toDateOnlyCR = (value: string | Date) => {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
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

export const toCostaRicaCalendarDate = (value: string | Date) => {
  const date = toDate(value);
  if (!Number.isFinite(date.getTime())) return new Date(Number.NaN);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: COSTA_RICA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const part = (type: string) =>
    Number(parts.find((item) => item.type === type)?.value);
  return new Date(
    part("year"),
    part("month") - 1,
    part("day"),
    part("hour"),
    part("minute"),
    part("second"),
    date.getUTCMilliseconds(),
  );
};

export const nowInCostaRicaCalendar = () => toCostaRicaCalendarDate(new Date());
