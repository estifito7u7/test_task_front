import { UserModel } from "@/modules/authentification/domain/models/UserModel";

export interface EvidenceFileItem {
  fileUrl: string;
  filename: string;
  extension?: string;
  user?: UserModel;
}
export const evidenceGallerySx = {
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",
    sm: "repeat(2, minmax(0, 1fr))",
    md: "repeat(3, minmax(0, 1fr))",
    xl: "repeat(4, minmax(0, 1fr))",
  },
  gap: 2.5,
};
