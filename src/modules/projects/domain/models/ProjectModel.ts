import { ColumnModel } from "./ColumnModel";
import { TagModel } from "./TagModel";

export type ProjectModel = {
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
	permissions?: PermissionsProjectModel[]
permissionsInput?:PermissionsProjectModel[]
	tags?: TagModel[]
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


export type PermissionsProjectModel = {
	user?: number;
	permissions?: string[]
}

