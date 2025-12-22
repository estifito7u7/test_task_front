


// infrastructure/http/CommentHttpRepository.ts
// infrastructure/http/CommentHttpRepository.ts
import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { CommentRepository } from "../../domain/repositories/comment.repository";
import { CommentModel, ReactionModel } from "../../domain/models/CommentModel";

export class CommentsHttpRepository implements CommentRepository {
    constructor(private readonly httpClient = HttpClient) {}
    
    private readonly basepath = "api/comments/";
    private readonly basepathReaction = "api/reactions/";

    // ✅ GET comentarios
    async getComments(id: number): Promise<CommentModel[]> {
        const response: AxiosResponse<CommentModel[]> = await this.httpClient.get(
            `${this.basepath}?evidence_id=${id}`
        );
        return response.data;
    }

    // ✅ NUEVO: GET replies
    async getCommentsReplies(parentId: number): Promise<CommentModel[]> {
        const response: AxiosResponse<CommentModel[]> = await this.httpClient.get(
            `${this.basepath}?parent_id=${parentId}`
        );
        return response.data;
    }

    // ✅ POST comentario
    async postComment(data: { evidence_id: number; text: string; parent_id?: number }): Promise<CommentModel> {
        const response = await this.httpClient.post<CommentModel>(this.basepath, data);
        return response.data;
    }

    // ✅ PUT comentario
    async putComment(id: number, data: { text: string }): Promise<CommentModel> {
        const url = `${this.basepath}${id}/`;
        const response = await this.httpClient.put<CommentModel>(url, data);
        return response.data;
    }

    // ✅ DELETE comentario
    async deleteComment(data: number): Promise<AxiosResponse> {
        const url = `${this.basepath}${data}/`;
        const response = await this.httpClient.delete<number>(url);
        return response;
    }

    // ✅ POST reacción
    async postReaction(data: { comment: number; type: "like" | "dislike" }): Promise<any> {
        const response = await this.httpClient.post<any>(this.basepathReaction, data);
        return response.data;
    }

    // ✅ GET reacciones
    async getReactions(): Promise<ReactionModel[]> {
        const response: AxiosResponse<ReactionModel[]> = await this.httpClient.get(this.basepathReaction);
        return response.data;
    }
}