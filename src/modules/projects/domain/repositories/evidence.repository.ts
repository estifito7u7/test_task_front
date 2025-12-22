import { AxiosResponse } from "axios";
import { EvidenceModel } from "../models/EvidenceModel";


export interface EvidenceRepository {
	getEvidences(id?:number): Promise<EvidenceModel[]>;
	postEvidence(data: EvidenceModel): Promise<EvidenceModel>;
	putEvidence(data: EvidenceModel): Promise<EvidenceModel>;
	deleteEvidence(data: number): Promise<AxiosResponse>;
}
