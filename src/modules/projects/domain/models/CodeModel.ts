export type CodeModel = {
  code?: string;
  action?: "join_instead" | string;
  project_id?: number;
  detail?: string;
  users?: { id: number; first_name: string; last_name: string }[];
};
