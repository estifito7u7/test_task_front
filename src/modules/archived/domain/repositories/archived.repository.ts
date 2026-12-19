import { AxiosResponse } from "axios";
import { ArchivedProjectModel } from "../models/ArchivedProjectModel";

export interface ArchivedRepository {
	getArchivesProjects(): Promise<ArchivedProjectModel[]>;
	postRestoreProject(id: number): Promise<AxiosResponse>;
}
