import { UserModel } from "@/modules/authentification/domain/models/UserModel";


export type TemplateModel = {
  id?: number;
  name?: string;
  description?: string;
  image?: string | File | null;
  columns?: string[];
  user?: UserModel
  published?: boolean;
  average_rating?: number;
  rating_count?: number;  // Opcional si quieres mostrar
};
export type TemplateRatingModel = {
  id?: number;
  template: number;
  user: number;
  rating: number;
};
