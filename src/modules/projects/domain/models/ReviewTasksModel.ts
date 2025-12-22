import { FilesModel } from "./FIlesModel";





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
};

export type ReviewTaskSendModel = {
  project_id?:number;
  good_task_ids?: number[];
  bad_task_ids?: number[];
};

export type ReviewTasksResponse ={
  tasks: ReviewTasksModel[];
  good_task_ids: number[];
  bad_task_ids: number[];
}

export type ReviewHistoryModel = {
  id?: number;
  name?: string;
  project_id?: number,
  created_at?: string;
  good_task_ids?: number[];
  bad_task_ids?: number[];
  bad_tasks?:number[]
  good_tasks?:number[]
}