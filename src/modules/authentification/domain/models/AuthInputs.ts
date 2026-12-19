import type { RegisterModel } from "./RegisterModel";

export type RegisterInput = Omit<RegisterModel, "photo"> & { photo?: Blob };

export type UpdateProfileInput = {
  first_name: string;
  last_name: string;
  photo?: Blob;
};
