import { FilesService } from "../application/services/FilesService";
import { FilesHttpRepository } from "../infrastructure/http/FilesHttpRepository";

const filesService = new FilesService(new FilesHttpRepository());

export default filesService;
