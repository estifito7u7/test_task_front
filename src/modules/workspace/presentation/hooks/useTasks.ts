import { useCallback, useEffect, useState } from "react";
import { isCancel } from "axios";
import tasksService from "../../composition/workspaceTasksService";
import type {
  TaskPageModel,
  TaskQueryModel,
} from "../../domain/models/TaskPageModel";

export function useTasks(
  query: TaskQueryModel = {
    search: "",
    status: "",
    priority: "",
    project: "",
    due: "",
    ordering: "due",
    page: 1,
  },
) {
  const [data, setData] = useState<TaskPageModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const timer = window.setTimeout(() => {
      tasksService
        .getTasks(query, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setData(result);
        })
        .catch((cause) => {
          if (!controller.signal.aborted && !isCancel(cause))
            setError("No pudimos cargar tus tareas. Vuelve a intentarlo.");
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, revision]);
  return { data, loading, error, refresh };
}
