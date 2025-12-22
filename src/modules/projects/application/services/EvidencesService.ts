
import { AxiosResponse } from "axios";
import { EvidenceModel } from "../../domain/models/EvidenceModel";
import { EvidencesHttpRepository } from "../../infrastructure/http/EvidenceHttpRepository";
import { GetEvidencesCase } from "../use-cases/evidences/GetEvidencesCase";
import { PostEvidenceCase } from "../use-cases/evidences/PostEvidenceCase";
import { PutEvidenceCase } from "../use-cases/evidences/PutEvidenceCase";
import { DeleteEvidenceCase } from "../use-cases/evidences/DeleteEvidenceCase";
class EvidenceService {
    private evidencesHttpRepository: EvidencesHttpRepository;
    private getEvidencesCase: GetEvidencesCase;
    private postEvidenceCase: PostEvidenceCase;
    private putEvidenceCase: PutEvidenceCase;
    private deleteEvidenceCase: DeleteEvidenceCase;
    constructor() {
        this.evidencesHttpRepository = new EvidencesHttpRepository();
        this.getEvidencesCase = new GetEvidencesCase(this.evidencesHttpRepository);
        this.postEvidenceCase = new PostEvidenceCase(this.evidencesHttpRepository);
        this.putEvidenceCase = new PutEvidenceCase(this.evidencesHttpRepository);
        this.deleteEvidenceCase = new DeleteEvidenceCase(this.evidencesHttpRepository);
    }

    async getEvidences(id?:number): Promise<EvidenceModel[]> {
        const result = await this.getEvidencesCase.execute(id);
        return result;
    }

    async postEvidence(data:EvidenceModel): Promise<EvidenceModel> {
        const result = await this.postEvidenceCase.execute(data);
        return result;
    }

    async putEvidence(data:EvidenceModel): Promise<EvidenceModel> {
        const result = await this.putEvidenceCase.execute(data);
        return result;
    }

    async deleteEvidence(data:number): Promise<AxiosResponse> {
        const result = await this.deleteEvidenceCase.execute(data);
        return result;
    }
    
}

const evidenceService = new EvidenceService();
export default evidenceService;
