import { ColumnService } from "../application/services/ColumnService";
import { ColumnsHttpRepository } from "../infrastructure/http/ColumnHttpRepository";

const columnService = new ColumnService(new ColumnsHttpRepository());

export default columnService;
