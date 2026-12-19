import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { COSTA_RICA_TIMEZONE, dayjsInCostaRica } from "@/core/utils/dateTime";

dayjs.extend(duration);

export const getTimeLeft = (targetDate: string) => {
  const now = dayjs().tz(COSTA_RICA_TIMEZONE);
  const end = /^\d{4}-\d{2}-\d{2}$/.test(targetDate)
    ? dayjsInCostaRica(targetDate).endOf("day")
    : dayjsInCostaRica(targetDate);
  if (!end.isValid()) return "Fecha no válida";
  const diffMs = end.diff(now);

  if (diffMs <= 0) return "Ya terminó";

  const timeLeft = dayjs.duration(diffMs);
  const days = Math.floor(timeLeft.asDays());
  const hours = timeLeft.hours();
  const minutes = timeLeft.minutes();

  const parts = [];
  if (days > 0) parts.push(`${days} día${days !== 1 ? "s" : ""}`);
  if (hours > 0) parts.push(`${hours} hora${hours !== 1 ? "s" : ""}`);
  if (minutes > 0 || parts.length === 0)
    parts.push(`${minutes} minuto${minutes !== 1 ? "s" : ""}`);

  return `Termina en ${parts.join(", ")}`;
};
