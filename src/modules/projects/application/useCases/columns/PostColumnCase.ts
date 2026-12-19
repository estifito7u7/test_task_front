import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import { ColumnRepository } from "@/modules/projects/domain/repositories/column.repository";

export class PostColumnCase {
  constructor(private readonly columnRepository: ColumnRepository) {}

  async execute(data: ColumnModel): Promise<ColumnModel> {
    return await this.columnRepository.postColumn(data);
  }
}
