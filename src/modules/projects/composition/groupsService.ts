import { GroupsService } from "../application/services/GroupsService";
import { GroupsHttpRepository } from "../infrastructure/http/GroupsHttpRepository";

const groupsService = new GroupsService(new GroupsHttpRepository());

export default groupsService;
