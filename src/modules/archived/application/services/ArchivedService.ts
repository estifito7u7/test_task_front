
import { AxiosResponse } from "axios";
import { ArchivedProjectModel } from "../../domain/models/ArchivedProjectModel";
import { ArchivedHttpRepository } from "../../infrastructure/http/ArchivedHttpRepository";
import { GetArchivesProjectsCase } from "../use-cases/GetArchivesProjectsCase";
import { PostRestoreProjectCase } from "../use-cases/PostRestoreProjectCase";


class ArchivedService {
    private archivedHttpRepository: ArchivedHttpRepository;
    private getArchivesProjectsCase: GetArchivesProjectsCase;
    private postRestoreProjectCase: PostRestoreProjectCase;
   

    constructor() {
        this.archivedHttpRepository = new ArchivedHttpRepository();
        this.getArchivesProjectsCase = new GetArchivesProjectsCase(this.archivedHttpRepository);
        this.postRestoreProjectCase = new PostRestoreProjectCase(this.archivedHttpRepository);
     
    }

    async getArchivesProjects(): Promise<ArchivedProjectModel[]> {
        const result = await this.getArchivesProjectsCase.execute();
        return result;
    }
    async postRestoreProject(id:number): Promise<AxiosResponse> {
        const result = await this.postRestoreProjectCase.execute(id);
        return result;
    }

}

const archivedService = new ArchivedService();
export default archivedService;
