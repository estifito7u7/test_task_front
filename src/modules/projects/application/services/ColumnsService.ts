
import { AxiosResponse } from "axios";
import { ColumnsHttpRepository } from "../../infrastructure/http/ColumnHttpRepository";
import { GetColumnsCase } from "../use-cases/columns/GetColumnsCase";
import { PostColumnCase } from "../use-cases/columns/PostColumnCase";
import { PutColumnCase } from "../use-cases/columns/PutColumnCase";
import { DeleteColumnCase } from "../use-cases/columns/DeleteColumnCase";
import { ColumnModel } from "../../domain/models/ColumnModel";
class ColumnService {
    private columnsHttpRepository: ColumnsHttpRepository;
    private getColumnsCase: GetColumnsCase;
    private postCOlumnCase: PostColumnCase;
    private putColumnCase: PutColumnCase;
    private deleteColumnCase: DeleteColumnCase;
    constructor() {
        this.columnsHttpRepository = new ColumnsHttpRepository();
        this.getColumnsCase = new GetColumnsCase(this.columnsHttpRepository);
        this.postCOlumnCase = new PostColumnCase(this.columnsHttpRepository);
        this.putColumnCase = new PutColumnCase(this.columnsHttpRepository);
        this.deleteColumnCase = new DeleteColumnCase(this.columnsHttpRepository);
    }

    async getColumns(): Promise<ColumnModel[]> {
        const result = await this.getColumnsCase.execute();
        return result;
    }

    async postColumn(data:ColumnModel): Promise<ColumnModel> {
        const result = await this.postCOlumnCase.execute(data);
        return result;
    }

    async putColumn(data:ColumnModel): Promise<ColumnModel> {
        const result = await this.putColumnCase.execute(data);
        return result;
    }

    async deleteColumn(data:number): Promise<AxiosResponse> {
        const result = await this.deleteColumnCase.execute(data);
        return result;
    }
    
}

const columnService = new ColumnService();
export default columnService;
