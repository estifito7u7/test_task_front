import { lazy } from "react";
import type { page } from "../../../../core/types/PageRouter";
import DrawerLayout from "../../../../main/layouts/DrawerLayout";
import { routes } from "../../../../main/router/constants/routes";

const HomePage = lazy(() => import("../pages/HomePage"));
const ProfilePage = lazy(
  () => import("../../../authentification/presentation/pages/ProfilePage"),
);

export const HomeRoutes: page[] = [
  {
    layout: DrawerLayout,
    path: routes.HOME.path,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [HomePage],
  },
  {
    layout: DrawerLayout,
    path: routes.PROFILE.path,
    requiredAuthorization: true,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [ProfilePage],
  },
];
