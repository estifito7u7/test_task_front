export interface TaskFiltersModel {
  search: string;
  status: string;
  priority: string;
  project: string;
  due: string;
  ordering: string;
}

export const emptyTaskFilters = (): TaskFiltersModel => ({
  search: "",
  status: "",
  priority: "",
  project: "",
  due: "",
  ordering: "due",
});
