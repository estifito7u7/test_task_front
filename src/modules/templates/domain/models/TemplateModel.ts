import type { UserModel } from "../../../authentification/domain/models/UserModel";

export type TemplateModel = {
  id?: number;
  name?: string;
  description?: string;
  image?: string | File | null;
  columns?: string[];
  user?: UserModel;
  published?: boolean;
  average_rating?: number;
  rating_count?: number;
  has_imported?: boolean;
};
export type TemplateRatingModel = {
  id?: number;
  template: number;
  user: number;
  rating: number;
};

export interface TemplateColumn {
  id: string;
  name: string;
}
