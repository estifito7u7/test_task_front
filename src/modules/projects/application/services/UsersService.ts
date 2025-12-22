
import { UserModel } from "@/modules/authentification/domain/models/UserModel";
import { GetUsersCase } from "../use-cases/user/GetUsersCase";
import { UsersHttpRepository } from "../../infrastructure/http/usersHttpRepository";

class UsersService {
    private usersHttpRepository: UsersHttpRepository;
    private getUsersCase: GetUsersCase;
    constructor() {
        this.usersHttpRepository = new UsersHttpRepository();
        this.getUsersCase = new GetUsersCase(this.usersHttpRepository);
    }

    async getUsers(): Promise<UserModel[]> {
        const result = await this.getUsersCase.execute();
        return result;
    }

  
}

const usersService = new UsersService();
export default usersService;
