import { TemplatesService } from "../application/services/TemplatesService";
import { TemplatesHttpRepository } from "../infrastructure/http/TemplateHttpRepository";

const templatesService = new TemplatesService(new TemplatesHttpRepository());

export default templatesService;
