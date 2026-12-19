import { AxiosResponse } from "axios";
import { ArchivedRepository } from "../../domain/repositories/archived.repository";



export class PostRestoreProjectCase {
    constructor(private readonly archivedRepository: ArchivedRepository) {}

    async execute( id:number ): Promise<AxiosResponse> {
        return await this.archivedRepository.postRestoreProject(id);
    }
}