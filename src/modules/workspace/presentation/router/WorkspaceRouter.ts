import { lazy } from "react";
import type { page } from "@/core/types/PageRouter";
import DrawerLayout from "@/main/layouts/DrawerLayout";
import { routes } from "@/main/router/constants/routes";

const WorkspaceProjectsPage = lazy(
  () => import("../pages/WorkspaceProjectsPage"),
);
const WorkspaceTasksPage = lazy(() => import("../pages/WorkspaceTasksPage"));
export const WorkspaceRoutes: page[] = [
  {
    layout: DrawerLayout,
    path: routes.WORKSPACE_PROJECTS.path,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [WorkspaceProjectsPage],
  },

  {
    layout: DrawerLayout,
    path: routes.WORKSPACE_TASKS.path,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [WorkspaceTasksPage],
  },
];
