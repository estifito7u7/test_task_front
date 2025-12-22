


export type TaskHistoryModel = {
    id?: number;
    task?:number
    change_type?: string;
    before_data?:{
        id?:number
        column?:number,
        column_name?:string,
        description?:string,
        position?:number,
        name?:string,
        status?:string,
        priority?:string,
    }
    after_data?:{
        id?:number
        column?:number,
        column_name?:string,
        description?:string,
        position?:number,
        name?:string,
        status?:string,
        priority?:string,
    },

timestamp?:string
};


