export type TaskHistoryPerson = {
  id?: number;
  first_name?: string;
  last_name?: string;
  email?: string;
};

export type TaskHistoryEntity = {
  id?: number;
  name?: string;
  status?: string;
  color?: string;
};

export type TaskHistorySnapshot = {
  [key: string]: unknown;
  id?: number;
  name?: string;
  description?: string;
  content?: string;
  column?: number;
  column_name?: string;
  position?: number;
  status?: string;
  priority?: string;
  start_date?: string | null;
  end_date?: string | null;
  date_created?: string | null;
  duration?: number;
  progress?: number;
  is_evidence?: boolean;
  active?: boolean;
  open?: boolean;
  project?: number;
  project_name?: string;
  parent?: TaskHistoryEntity | null;
  in_charge?: TaskHistoryPerson | null;
  assign?: TaskHistoryPerson[];
  tags?: TaskHistoryEntity[];
  dependencies?: TaskHistoryEntity[];
};

export type TaskHistoryModel = {
  id?: number;
  task?: number;
  change_type?: string;
  before_data?: TaskHistorySnapshot;
  after_data?: TaskHistorySnapshot;
  timestamp?: string;
};
