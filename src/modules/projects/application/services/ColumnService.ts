import type { ColumnRepository } from "../../domain/repositories/column.repository";
import { GetColumnsCase } from "../useCases/columns/GetColumnsCase";
import { PostColumnCase } from "../useCases/columns/PostColumnCase";
import { PutColumnCase } from "../useCases/columns/PutColumnCase";
import { DeleteColumnCase } from "../useCases/columns/DeleteColumnCase";
import { ColumnModel } from "../../domain/models/ColumnModel";
export class ColumnService {
  private columnsHttpRepository: ColumnRepository;
  private getColumnsCase: GetColumnsCase;
  private postCOlumnCase: PostColumnCase;
  private putColumnCase: PutColumnCase;
  private deleteColumnCase: DeleteColumnCase;
  constructor(repository: ColumnRepository) {
    this.columnsHttpRepository = repository;
    this.getColumnsCase = new GetColumnsCase(this.columnsHttpRepository);
    this.postCOlumnCase = new PostColumnCase(this.columnsHttpRepository);
    this.putColumnCase = new PutColumnCase(this.columnsHttpRepository);
    this.deleteColumnCase = new DeleteColumnCase(this.columnsHttpRepository);
  }

  async getColumns(): Promise<ColumnModel[]> {
    const result = await this.getColumnsCase.execute();
    return result;
  }

  async postColumn(data: ColumnModel): Promise<ColumnModel> {
    const result = await this.postCOlumnCase.execute(data);
    return result;
  }

  async putColumn(data: ColumnModel): Promise<ColumnModel> {
    const result = await this.putColumnCase.execute(data);
    return result;
  }

  async deleteColumn(data: number): Promise<void> {
    const result = await this.deleteColumnCase.execute(data);
    return result;
  }
}
