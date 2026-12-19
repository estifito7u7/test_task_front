import { useWebSocket } from "./useWebSocket";

type ProjectWSProps = {
  projectId: number | null;
  token: string | null;
  onRefresh: () => void;
};

export function useProjectWS({ projectId, token, onRefresh }: ProjectWSProps) {
  const path = projectId ? `/ws/projects/${projectId}/` : null;

  useWebSocket(path, token, (data) => {
    switch (data.type) {
      case "task_updated":
      case "task_moved":
      case "task_deleted":
      case "task_duplicated":
      case "reconnected":
      case "resync":
      case "project_reload":
        console.log("🔄 Proyecto actualizado:", data.type);
        onRefresh();
        break;
    }
  });
}
