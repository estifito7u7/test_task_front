import { CommentRepository } from "@/modules/projects/domain/repositories/comment.repository";
import { AxiosResponse } from "axios";


export class DeleteReactionCase {
	constructor(private readonly CommentRepository: CommentRepository) {}

	async execute(data: number): Promise<AxiosResponse> {
		return await this.CommentRepository.deleteReaction(data);
	}
}