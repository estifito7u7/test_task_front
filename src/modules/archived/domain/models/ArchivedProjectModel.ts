import { ColumnModel } from "@/modules/projects/domain/models/ColumnModel";


export type ArchivedProjectModel = {
    id?: number;
    name?: string;
    description?: string;
    priority?: string;
    in_charge_id?: number;
    in_charge?: {
        photo?: string 
        id?: number;
        email?: string;
        first_name?: string;
        last_name?: string;
    };
    columns?: ColumnModel[];
    active?: boolean;
    assign?: number[];
    photo?: string| null
    date_created?: string
    start_date?: string
    end_date?: string
    template?: string
    code?: string
};


