import { formatDateCR, toDateOnlyCR } from "@/core/utils/dateTime";

export const taskStatusLabels: Record<string, string> = {
  Created: "Por hacer",
  In_Progress: "En progreso",
  Completed: "Completada",
};
export const taskPriorityLabels: Record<string, string> = {
  High: "Alta",
  Medium: "Media",
  Low: "Baja",
};
export function taskDate(value?: string | null): string {
  if (!value) return "Sin fecha";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? formatDateCR(value) : "Sin fecha";
}

function dateOnly(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? toDateOnlyCR(value) : null;
}

export function filterTasks<
  T extends {
    name?: string | null;
    description?: string | null;
    content?: string | null;
    status?: string | null;
    priority?: string | null;
    project?: number | string | null;
    end_date?: string | null;
    date_created?: string | null;
    isOverdue?: boolean;
  },
>(
  tasks: T[] | null | undefined,
  filters: {
    search: string;
    status: string;
    priority: string;
    project: string;
    due: string;
    ordering: string;
  },
): T[] {
  if (!tasks) return [];
  const result = tasks.filter((task) => {
    const q = filters.search.toLowerCase();
    const matchSearch =
      !q ||
      String(task.name ?? "")
        .toLowerCase()
        .includes(q) ||
      String(task.description ?? "")
        .toLowerCase()
        .includes(q) ||
      String(task.content ?? "")
        .toLowerCase()
        .includes(q);

    const matchStatus = !filters.status || task.status === filters.status;
    const matchPriority =
      !filters.priority || task.priority === filters.priority;
    const matchProject =
      !filters.project || String(task.project) === filters.project;

    let matchDue = true;
    if (filters.due === "overdue") {
      matchDue = task.isOverdue === true;
    } else if (filters.due === "today") {
      const dueDate = dateOnly(task.end_date);
      matchDue = dueDate ? dueDate === toDateOnlyCR(new Date()) : false;
    } else if (filters.due === "week") {
      const today = toDateOnlyCR(new Date());
      const nextWeekDate = new Date(`${today}T12:00:00Z`);
      nextWeekDate.setUTCDate(nextWeekDate.getUTCDate() + 7);
      const nextWeek = nextWeekDate.toISOString().slice(0, 10);
      const dueDate = dateOnly(task.end_date);
      matchDue = dueDate ? dueDate >= today && dueDate <= nextWeek : false;
    }

    return (
      matchSearch && matchStatus && matchPriority && matchProject && matchDue
    );
  });

  const { ordering } = filters;
  if (ordering === "priority") {
    const prioOrder: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
    result.sort(
      (a, b) =>
        (prioOrder[a.priority ?? ""] ?? 99) -
        (prioOrder[b.priority ?? ""] ?? 99),
    );
  } else if (ordering === "newest") {
    result.sort(
      (a, b) =>
        (Date.parse(b.date_created ?? "") || 0) -
        (Date.parse(a.date_created ?? "") || 0),
    );
  } else if (ordering === "name") {
    result.sort((a, b) =>
      String(a.name ?? "").localeCompare(String(b.name ?? "")),
    );
  } else {
    result.sort((a, b) =>
      (dateOnly(a.end_date) ?? "9999-12-31").localeCompare(
        dateOnly(b.end_date) ?? "9999-12-31",
      ),
    );
  }

  return result;
}
