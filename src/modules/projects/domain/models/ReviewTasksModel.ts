import { FilesModel } from "./FilesModel";

export type ReviewTasksModel = {
  id: number;
  name?: string;
  description?: string;
  date_created?: string;
  priority?: string;
  status?: string;
  end_date?: string;
  start_date?: string;
  is_evidence?: boolean;
  project?: number;
  files?: FilesModel[];
  review?: {
    status: "in_review" | "changes_requested" | "approved";
    reason: string;
    reviewer: string | null;
    reviewed_at: string | null;
  };
};

export type ReviewTaskSendModel = {
  project_id?: number;
  good_task_ids?: number[];
  bad_task_ids?: number[];
  reasons?: Record<string, string>;
};

export type ReviewTasksResponse = {
  tasks: ReviewTasksModel[];
  good_task_ids: number[];
  bad_task_ids: number[];
  decisions?: Record<number, NonNullable<ReviewTasksModel["review"]>>;
};

export interface TaskReviewSummary {
  approved: ReviewTasksModel[];
  rejected: ReviewTasksModel[];
  pending: ReviewTasksModel[];
}

export type ReviewHistoryModel = {
  id?: number;
  name?: string;
  project_id?: number;
  created_at?: string;
  good_task_ids?: number[];
  bad_task_ids?: number[];
  bad_tasks?: ReviewTasksModel[];
  good_tasks?: ReviewTasksModel[];
};

export type SavedReviewHistory = ReviewHistoryModel & {
  id: number;
  name: string;
  created_at: string;
  good_tasks: ReviewTasksModel[];
  bad_tasks: ReviewTasksModel[];
};
