import type { TaskModel } from "../../domain/models/TaskModel";
import { dependencyError, parseCalendarDate } from "./gantt";

export function taskRuleError(
  task: TaskModel,
  tasks: TaskModel[],
  projectStart?: string,
  projectEnd?: string,
): string | null {
  const start = task.start_date ? parseCalendarDate(task.start_date) : null;
  const end = task.end_date ? parseCalendarDate(task.end_date) : null;
  const lower = parseCalendarDate(projectStart);
  const upper = parseCalendarDate(projectEnd);

  if (
    task.duration != null &&
    (!Number.isInteger(task.duration) || task.duration < 1)
  )
    return "La duración debe ser un número entero de al menos un día.";
  if (
    task.progress != null &&
    (!Number.isFinite(task.progress) ||
      task.progress < 0 ||
      task.progress > 100)
  )
    return "El progreso debe estar entre 0 % y 100 %.";
  if (task.start_date && !start) return "La fecha de inicio no es válida.";
  if (task.end_date && !end) return "La fecha de terminación no es válida.";
  if (
    task.start_date?.includes("T") &&
    !Number.isFinite(new Date(task.start_date).getTime())
  )
    return "La fecha de inicio no es válida.";
  if (
    task.end_date?.includes("T") &&
    !Number.isFinite(new Date(task.end_date).getTime())
  )
    return "La fecha de terminación no es válida.";
  if (start && end && end < start)
    return "La fecha de terminación debe ser igual o posterior al inicio.";
  if (
    task.start_date?.includes("T") &&
    task.end_date?.includes("T") &&
    new Date(task.end_date) < new Date(task.start_date)
  ) {
    return "La fecha de terminación debe ser igual o posterior al inicio.";
  }
  if (lower && ((start && start < lower) || (end && end < lower)))
    return "Las fechas deben estar dentro del proyecto.";
  if (upper && ((start && start > upper) || (end && end > upper)))
    return "Las fechas deben estar dentro del proyecto.";

  const dependencies = task.dependencies ?? [];
  if (new Set(dependencies).size !== dependencies.length)
    return "Hay dependencias repetidas.";
  for (const id of dependencies) {
    if (task.id == null) {
      if (!tasks.some((item) => item.id === id))
        return "La dependencia seleccionada ya no existe.";
      continue;
    }
    const remaining = tasks.map((item) =>
      item.id === task.id ? { ...item, dependencies: [] } : item,
    );
    const error = dependencyError(remaining, id, task.id);
    if (error) return error;
  }
  if (
    task.status === "Completed" &&
    dependencies.some(
      (id) => tasks.find((item) => item.id === id)?.status !== "Completed",
    )
  ) {
    return "No puedes completar esta tarea mientras tenga dependencias pendientes.";
  }
  return null;
}
