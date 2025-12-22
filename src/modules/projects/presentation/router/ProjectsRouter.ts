import { page } from "@/core/types/PageRouter";
import { routes } from "@/main/router/constants/routes";
import { lazy } from "react";
import DrawerLayout from "@/main/layouts/DrawerLayout";

// import { permissionsEvidence, rolesEvidence } from "../../RolesPermissions";
const ProjectBoard = lazy(() => import("../pages/ProjectBoardPage"));
const ProjectsPage = lazy(() => import("../pages/ProjectsPage"));
export const ProjectsRoutes: page[] = [
	{
		layout: DrawerLayout,
		path: routes.PROJECTS.path,
		requiredAuthorization: false,
		requiredPermissions: [],
		requiredRoles: [],
		elements: [ProjectsPage],
	},
	 {
    layout: DrawerLayout,
    path: `${routes.PROJECTS.path}/:projectId`, // '/projects/:projectId'
    requiredAuthorization: false,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [ProjectBoard],
  },
	
];
