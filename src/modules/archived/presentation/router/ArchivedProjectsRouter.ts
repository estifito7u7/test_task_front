import { page } from "@/core/types/PageRouter";
import { routes } from "@/main/router/constants/routes";
import { lazy } from "react";
import DrawerLayout from "@/main/layouts/DrawerLayout";

const ArchivedProjectsPage = lazy(
  () => import("../pages/ArchivedProjectsPage"),
);
export const ArchivedProjectsRoutes: page[] = [
  {
    layout: DrawerLayout,
    path: routes.ARCHIVED_PROJECTS.path,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [ArchivedProjectsPage],
  },
];
