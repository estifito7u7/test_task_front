import { page } from "@/core/types/PageRouter";
import { routes } from "@/main/router/constants/routes";
import { lazy } from "react";
import DrawerLayout from "@/main/layouts/DrawerLayout";


const TemplatePage = lazy(() => import("../pages/TemplatesPage"));
const TemplatePageCreate = lazy(() => import("../pages/TemplatePageCreate"));
export const TemplatesRoutes: page[] = [
	{
		layout: DrawerLayout,
		path: routes.TEMPLATES.path,
		requiredAuthorization: false,
		requiredPermissions: [],
		requiredRoles: [],
		elements: [TemplatePage],
	},
	{
		layout: DrawerLayout,
		path: routes.TEMPLATESCREATE.path,
		requiredAuthorization: false,
		requiredPermissions: [],
		requiredRoles: [],
		elements: [TemplatePageCreate],
	},

	 {
		layout: DrawerLayout,
		path: `${routes.TEMPLATESCREATE.path}/:templateId`,
		requiredAuthorization: false,
		requiredPermissions: [],
		requiredRoles: [],
		elements: [TemplatePageCreate],
	  },
	
	
];
