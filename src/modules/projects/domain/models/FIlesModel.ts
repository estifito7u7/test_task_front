import { UserModel } from "@/modules/authentification/domain/models/UserModel";


export type FilesModel = {
    id?: number;
    file?:File;
    filename?:string;
    uploaded_at	?: string;
    evidence?:number;
    extension?:string
    user?:UserModel
};
