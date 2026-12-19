import { UsersService } from "../application/services/UsersService";
import { UsersHttpRepository } from "../infrastructure/http/UsersHttpRepository";

const usersService = new UsersService(new UsersHttpRepository());

export default usersService;
