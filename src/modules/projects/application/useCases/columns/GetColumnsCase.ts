import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";
import { ColumnRepository } from "@/modules/projects/domain/repositories/column.repository";

export class GetColumnsCase {
  constructor(private readonly columnRepository: ColumnRepository) {}

  async execute(): Promise<ColumnModel[]> {
    return await this.columnRepository.getColumns();
  }
}
