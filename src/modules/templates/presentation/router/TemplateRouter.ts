import { lazy } from "react";
import DrawerLayout from "@/main/layouts/DrawerLayout";
import { routes } from "@/main/router/constants/routes";
import type { page } from "@/core/types/PageRouter";
const TemplatePage = lazy(() => import("../pages/TemplatesPage"));
const TemplateCreatePage = lazy(() => import("../pages/TemplateCreatePage"));
export const TemplatesRoutes: page[] = [
  {
    layout: DrawerLayout,
    path: routes.TEMPLATES.path,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [TemplatePage],
  },
  {
    layout: DrawerLayout,
    path: routes.TEMPLATESCREATE.path,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [TemplateCreatePage],
  },

  {
    layout: DrawerLayout,
    path: `${routes.TEMPLATESCREATE.path}/:templateId`,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [TemplateCreatePage],
  },
];
