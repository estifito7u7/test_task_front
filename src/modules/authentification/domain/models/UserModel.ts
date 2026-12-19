export type UserModel = {
  id: number;
  email: string;
  photo?: string | null;
  picture?: string | null;
  avatar?: string | null;
  avatar_url?: string | null;
  image?: string | null;
  first_name: string;
  last_name: string;
  get_full_name: string;
  get_short_name: string;
};
