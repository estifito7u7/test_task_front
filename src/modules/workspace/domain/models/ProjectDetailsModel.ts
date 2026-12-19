export interface ProjectParticipant {
  id: number;
  name: string;
  email: string;
  photo: string | null;
  role: "Responsable" | "Participante";
  assignedTasks: number;
  completedTasks: number;
  lastSeenAt: string | null;
  lastSeenSource: "activity" | "login" | null;
}

export interface ProjectMovement {
  id: string;
  kind: "task" | "comment";
  label: string;
  detail: string;
  actor: string | null;
  occurredAt: string;
}

export interface ProjectDetailsModel {
  project: {
    id: number;
    name: string;
    description: string;
    priority: string;
    startDate: string | null;
    endDate: string | null;
    updatedAt: string | null;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    upcomingTasks: number;
    nextDueDate: string | null;
    progress: number;
  };
  participants: ProjectParticipant[];
  activity: ProjectMovement[];
}
