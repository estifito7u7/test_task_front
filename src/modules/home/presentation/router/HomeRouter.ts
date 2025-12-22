import { page } from "@/core/types/PageRouter";
import { routes } from "@/main/router/constants/routes";
import { lazy } from "react";
import DrawerLayout from "@/main/layouts/DrawerLayout";
// import { permissionsEvidence, rolesEvidence } from "../../RolesPermissions";
const HomePage = lazy(() => import("../pages/HomePage"));
export const HomeRoutes: page[] = [
	{
		layout: DrawerLayout,
		path: routes.HOME.path,
		requiredAuthorization: true,
		requiredPermissions: [],
		requiredRoles: [],
		elements: [HomePage],
	},

];
