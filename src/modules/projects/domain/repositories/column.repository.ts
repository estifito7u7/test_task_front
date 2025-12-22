import { AxiosResponse } from "axios";
import { ColumnModel } from "../models/ColumnModel";



export interface ColumnRepository {
	getColumns(): Promise<ColumnModel[]>;
	postColumn(data: ColumnModel): Promise<ColumnModel>;
	putColumn(data: ColumnModel): Promise<ColumnModel>;
	deleteColumn(data: number): Promise<AxiosResponse>;
	
}
