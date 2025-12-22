
import { UserModel } from "@/modules/authentification/domain/models/UserModel";


export interface UsersRepository {
    getUsers(): Promise<UserModel[]>;
  
}
