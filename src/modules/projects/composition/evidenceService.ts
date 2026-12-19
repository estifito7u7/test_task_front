import { EvidenceService } from "../application/services/EvidenceService";
import { EvidencesHttpRepository } from "../infrastructure/http/EvidenceHttpRepository";

const evidenceService = new EvidenceService(new EvidencesHttpRepository());

export default evidenceService;
