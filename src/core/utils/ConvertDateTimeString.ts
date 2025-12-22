import dayjs from "dayjs";

 export const getTimeLeft = (targetDate: string) => {
    const now = dayjs();
    const end = dayjs(targetDate);
    const diffMs = end.diff(now);

    if (diffMs <= 0) return "Ya terminó";

    const duration = dayjs.duration(diffMs);
    const days = duration.days();
    const hours = duration.hours();
    const minutes = duration.minutes();

    const parts = [];
    if (days > 0) parts.push(`${days} día${days !== 1 ? "s" : ""}`);
    if (hours > 0) parts.push(`${hours} hora${hours !== 1 ? "s" : ""}`);
    if (minutes > 0) parts.push(`${minutes} minuto${minutes !== 1 ? "s" : ""}`);

    return `Termina en ${parts.join(", ")}`;
  };
