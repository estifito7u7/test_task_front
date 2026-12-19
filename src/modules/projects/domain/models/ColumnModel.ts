import { TaskModel } from "./TaskModel";

export type ColumnModel = {
  id?: string;
  project?: number;
  name?: string;
  tasks?: TaskModel[];
};
