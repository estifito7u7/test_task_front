import { ArchivedService } from "../application/services/ArchivedService";
import { ArchivedHttpRepository } from "../infrastructure/http/ArchivedHttpRepository";

const archivedService = new ArchivedService(new ArchivedHttpRepository());

export default archivedService;
