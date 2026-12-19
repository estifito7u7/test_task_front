import { UserModel } from "@/modules/authentification/domain/models/UserModel";



// export type TaskModel = {
//     id?: number;
//     name?: string;
//     description?: string;
//     date_created?: string;
//     priority?:string;
//     status?:string;
//     end_date?: string;
//     start_date?: string;
//     content?: string;
//     position?: string;
//     assign?:number[];
//     column?:string 
//     is_evidence?:boolean
//     tags?: number[]
//     project?:number
//     in_charge_id?:number,
//     in_charge?:UserModel
//     active?:boolean
// };


export type TaskModel = {
    id?: number;
    name?: string;
    description?: string;
    content?: string;
    date_created?: string;
    start_date?: string | null;
    end_date?: string;
    position?: number;
    column?: string;
    assign?: number[];
    tags?: number[];
    project?: number;
    in_charge_id?: number;
    in_charge?: UserModel;
    priority?: string;
    status?: string;
    active?: boolean;
    is_evidence?: boolean;
    duration?: number;       
    progress?: number;        
    parent?: number | null;   
    dependencies?: number[];
    open?: boolean;           
};
