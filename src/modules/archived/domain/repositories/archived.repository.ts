import { ArchivedProjectsPage } from "../models/ArchivedProjectModel";

export interface ArchivedRepository {
  getArchivesProjects(
    page: number,
    search: string,
    priority: string,
  ): Promise<ArchivedProjectsPage>;
  postRestoreProject(id: number): Promise<void>;
}
