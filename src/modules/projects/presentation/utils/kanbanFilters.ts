import type { TaskModel } from "../../domain/models/TaskModel";

export interface KanbanFilters {
  search: string;
  priorities: string[];
  statuses: string[];
  tagIds: number[];
  assignment: "all" | "mine" | "unassigned";
  due: "all" | "overdue" | "today" | "week" | "undated";
}

export const emptyKanbanFilters = (): KanbanFilters => ({
  search: "",
  priorities: [],
  statuses: [],
  tagIds: [],
  assignment: "all",
  due: "all",
});
export const priorityOptions = [
  { value: "High", label: "Alta" },
  { value: "Medium", label: "Media" },
  { value: "Low", label: "Baja" },
];
export const statusOptions = [
  { value: "Created", label: "Por hacer" },
  { value: "In_Progress", label: "En progreso" },
  { value: "Completed", label: "Completadas" },
];
export const assignmentLabels = {
  all: "Todas las personas",
  mine: "Asignadas a mí",
  unassigned: "Sin asignar",
};
export const dueLabels = {
  all: "Cualquier fecha",
  overdue: "Vencidas",
  today: "Vencen hoy",
  week: "Próximos 7 días",
  undated: "Sin fecha de entrega",
};

export function activeFilterKeys(
  filters: KanbanFilters,
): (keyof KanbanFilters)[] {
  return (Object.keys(filters) as (keyof KanbanFilters)[]).filter((key) => {
    const value = filters[key];
    return Array.isArray(value)
      ? value.length > 0
      : key === "search"
        ? value.trim().length > 0
        : value !== "all";
  });
}

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Costa_Rica",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dayInCR = (date: Date) => {
  const parts = dateFormatter.formatToParts(date);
  return ["year", "month", "day"]
    .map((type) => parts.find((part) => part.type === type)!.value)
    .join("-");
};

export function matchesKanbanFilters(
  task: TaskModel,
  filters: KanbanFilters,
  userId?: number,
  now = new Date(),
): boolean {
  const words = normalize(filters.search.trim()).split(/\s+/).filter(Boolean);
  const text = normalize(
    `${task.name ?? ""} ${task.description ?? ""} ${task.id ?? ""}`,
  );
  if (!words.every((word) => text.includes(word))) return false;
  if (
    filters.priorities.length &&
    !filters.priorities.includes(task.priority ?? "")
  )
    return false;
  if (filters.statuses.length && !filters.statuses.includes(task.status ?? ""))
    return false;
  if (
    filters.tagIds.length &&
    !filters.tagIds.some((id) => task.tags?.includes(id))
  )
    return false;
  if (
    filters.assignment === "mine" &&
    (userId == null || !task.assign?.includes(userId))
  )
    return false;
  if (filters.assignment === "unassigned" && task.assign?.length) return false;
  if (filters.due === "all") return true;
  const end = task.end_date ? new Date(task.end_date) : null;
  const hasDate = end != null && Number.isFinite(end.getTime());
  if (filters.due === "undated") return !hasDate;
  if (!hasDate || task.status === "Completed") return false;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(task.end_date!);
  const day = dateOnly ? task.end_date! : dayInCR(end!);
  const today = dayInCR(now);
  if (filters.due === "overdue") return dateOnly ? day < today : end! < now;
  if (filters.due === "today") return day === today;
  const lastDay = new Date(`${today}T12:00:00Z`);
  lastDay.setUTCDate(lastDay.getUTCDate() + 6);
  return day >= today && day <= lastDay.toISOString().slice(0, 10);
}

export function fullDropIndex(
  tasks: TaskModel[],
  visibleTasks: TaskModel[],
  draggedId: string,
  visibleIndex: number,
): number {
  const remaining = tasks.filter((task) => String(task.id) !== draggedId);
  const visible = visibleTasks.filter((task) => String(task.id) !== draggedId);
  const next = visible[visibleIndex];
  if (next) return remaining.findIndex((task) => task.id === next.id);
  const last = visible[visible.length - 1];
  return last
    ? remaining.findIndex((task) => task.id === last.id) + 1
    : remaining.length;
}
