import { ColumnRepository } from "@/modules/projects/domain/repositories/column.repository";

export class DeleteColumnCase {
  constructor(private readonly columnRepository: ColumnRepository) {}

  async execute(data: number): Promise<void> {
    return await this.columnRepository.deleteColumn(data);
  }
}
