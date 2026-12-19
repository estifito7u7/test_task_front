import type { TaskModel } from "../../domain/models/TaskModel";

// The API stores inclusive calendar days; Gantt uses local dates and exclusive ends.
export function parseCalendarDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isFinite(value.getTime())
      ? new Date(value.getFullYear(), value.getMonth(), value.getDate())
      : null;
  }
  if (value.includes("T") && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) {
    const instant = new Date(value);
    if (!Number.isFinite(instant.getTime())) return null;
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Costa_Rica",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(instant);
    const part = (type: string) =>
      Number(parts.find((item) => item.type === type)?.value);
    return new Date(part("year"), part("month") - 1, part("day"));
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

export function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function calendarDateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function calendarDuration(start: Date, end: Date): number {
  return Math.round(
    (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
      Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
      86400000,
  );
}

export function taskDateRange(task: TaskModel) {
  const start = parseCalendarDate(task.start_date);
  const end = parseCalendarDate(task.end_date);
  return start && end && end >= start
    ? { start, end: addCalendarDays(end, 1) }
    : null;
}

export function constrainTaskDates(
  start: Date,
  end: Date,
  mode: string,
  projectStart: Date | null,
  projectEnd: Date | null,
) {
  let from = parseCalendarDate(start)!;
  let to = parseCalendarDate(end)!;
  const limit = projectEnd ? addCalendarDays(projectEnd, 1) : null;
  if (projectStart && limit && limit <= projectStart) return null;
  const duration = Math.max(1, calendarDuration(from, to));
  if (mode === "move") {
    if (
      projectStart &&
      limit &&
      duration > calendarDuration(projectStart, limit)
    )
      return null;
    if (projectStart && from < projectStart) {
      from = new Date(projectStart);
      to = addCalendarDays(from, duration);
    }
    if (limit && to > limit) {
      to = new Date(limit);
      from = addCalendarDays(to, -duration);
    }
  } else {
    if (projectStart && from < projectStart) from = new Date(projectStart);
    if (limit && to > limit) to = new Date(limit);
  }
  return to > from ? { start: from, end: to } : null;
}

export function dependencyError(
  tasks: TaskModel[],
  source: number,
  target: number,
): string | null {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  if (source === target || !byId.has(source) || !byId.has(target))
    return "Selecciona dos tareas diferentes.";
  if (byId.get(target)?.dependencies?.includes(source))
    return "Esta dependencia ya existe.";
  const pending = [source];
  const visited = new Set<number>();
  while (pending.length) {
    const id = pending.pop()!;
    if (id === target) return "Esta dependencia crearía un ciclo entre tareas.";
    if (visited.has(id)) continue;
    visited.add(id);
    pending.push(...(byId.get(id)?.dependencies ?? []));
  }
  return null;
}

export function dependencyScheduleError(
  tasks: TaskModel[],
  taskId: number,
  start: Date,
  end: Date,
): string | null {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return "No se encontró la tarea que intentas programar.";

  for (const dependencyId of task.dependencies ?? []) {
    const dependency = tasks.find((item) => item.id === dependencyId);
    if (!dependency)
      return "Una de las dependencias seleccionadas ya no existe.";
    const dependencyRange = taskDateRange(dependency);
    if (!dependencyRange)
      return "Asigna fechas válidas a las dependencias antes de programar esta tarea.";
    if (+start < +dependencyRange.end)
      return "La tarea debe iniciar después de que terminen sus dependencias.";
  }

  for (const dependent of tasks) {
    if (dependent.id !== taskId && dependent.dependencies?.includes(taskId)) {
      const dependentRange = taskDateRange(dependent);
      if (dependentRange && +end > +dependentRange.start)
        return "El cambio se cruza con las fechas de una tarea dependiente.";
    }
  }

  return null;
}

export function escapeGanttText(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );
}
