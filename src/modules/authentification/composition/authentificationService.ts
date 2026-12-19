import { AuthentificationService } from "../application/services/AuthentificationService";
import { AuthentificationHttpRepository } from "../infrastructure/http/AuthentificationHttpRepository";

const authentificationService = new AuthentificationService(
  new AuthentificationHttpRepository(),
);

export default authentificationService;
