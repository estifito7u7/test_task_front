
import { AxiosResponse } from "axios";
import { FilesModel } from "../../domain/models/FIlesModel";
import { GetFilesCase } from "../use-cases/files/GetFilesCase";
import { PostFileCase } from "../use-cases/files/PostFileCase";
import { PutFileCase } from "../use-cases/files/PutFileCase";
import { DeleteFileCase } from "../use-cases/files/DeleteFileCase";
import { FilesHttpRepository } from "../../infrastructure/http/FilesHttpRepository";
class FilesService {
    private filesHttpRepository: FilesHttpRepository;
    private getFilesCase: GetFilesCase;
    private postFileCase: PostFileCase;
    private putFileCase: PutFileCase;
    private deleteFileCase: DeleteFileCase;
    constructor() {
        this.filesHttpRepository = new FilesHttpRepository();
        this.getFilesCase = new GetFilesCase(this.filesHttpRepository);
        this.postFileCase = new PostFileCase(this.filesHttpRepository);
        this.putFileCase = new PutFileCase(this.filesHttpRepository);
        this.deleteFileCase = new DeleteFileCase(this.filesHttpRepository);
    }

    async getFiles(id?:number): Promise<FilesModel[]> {
        const result = await this.getFilesCase.execute(id);
        return result;
    }

    async postFile(data:FormData): Promise<FilesModel> {
        const result = await this.postFileCase.execute(data);
        return result;
    }

    async putFile(data:File[]): Promise<FilesModel> {
        const result = await this.putFileCase.execute(data);
        return result;
    }

    async deleteFile(data:number): Promise<AxiosResponse> {
        const result = await this.deleteFileCase.execute(data);
        return result;
    }
    
}

const filesService = new FilesService();
export default filesService;
