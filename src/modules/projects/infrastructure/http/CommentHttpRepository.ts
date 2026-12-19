import HttpClient from "@/core/api/Http";
import { AxiosResponse } from "axios";
import { CommentRepository } from "../../domain/repositories/comment.repository";
import {
  CommentModel,
  CreateCommentInput,
  ReactionModel,
} from "../../domain/models/CommentModel";

export class CommentsHttpRepository implements CommentRepository {
  constructor(private readonly httpClient = HttpClient) {}

  private readonly basepath = "api/comments/";
  private readonly basepathReaction = "api/reactions/";

  async getComments(id: number): Promise<CommentModel[]> {
    const response: AxiosResponse<CommentModel[]> = await this.httpClient.get(
      `${this.basepath}?evidence_id=${id}`,
    );
    return response.data;
  }

  async getCommentsReplies(parentId: number): Promise<CommentModel[]> {
    const response: AxiosResponse<CommentModel[]> = await this.httpClient.get(
      `${this.basepath}${parentId}/replies/`,
    );
    return response.data;
  }

  async postComment(data: CreateCommentInput): Promise<CommentModel> {
    const form = new FormData();
    form.append("evidence_id", String(data.evidence_id));
    form.append("text", data.text.trim());
    if (data.parent_id) form.append("parent_id", String(data.parent_id));
    if (data.image) form.append("image", data.image, data.image.name);

    const response = await this.httpClient.post<CommentModel>(
      this.basepath,
      form,
    );
    return response.data;
  }

  async putComment(id: number, data: { text: string }): Promise<CommentModel> {
    const response = await this.httpClient.put<CommentModel>(
      `${this.basepath}${id}/`,
      data,
    );
    return response.data;
  }

  async deleteComment(data: number): Promise<void> {
    await this.httpClient.delete<number>(`${this.basepath}${data}/`);
  }

  async postReaction(data: {
    comment: number;
    type: "like" | "dislike";
  }): Promise<unknown> {
    const response = await this.httpClient.post<unknown>(
      this.basepathReaction,
      data,
    );
    return response.data;
  }

  async getReactions(): Promise<ReactionModel[]> {
    const response: AxiosResponse<ReactionModel[]> = await this.httpClient.get(
      this.basepathReaction,
    );
    return response.data;
  }
}
