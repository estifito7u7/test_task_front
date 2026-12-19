import { page } from "@/core/types/PageRouter";
import { routes } from "@/main/router/constants/routes";
import { lazy } from "react";
import { EmptyLayout } from "@/main/layouts/EmptyLayout";
import RegisterPage from "../pages/RegisterPage";
import ActivatePage from "../pages/ActivatePage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import LoginPage from "../pages/LoginPage";

export const AuthentificationRoutes: page[] = [
  {
    layout: EmptyLayout,
    path: routes.LOGIN.path,
    requiredAuthorization: false,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [LoginPage],
  },
  {
    layout: EmptyLayout,
    path: routes.REGISTER.path,
    requiredAuthorization: false,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [RegisterPage],
  },
  {
    layout: EmptyLayout,
    path: routes.ACTIVATE.path,
    requiredAuthorization: false,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [ActivatePage],
  },
  {
    layout: EmptyLayout,
    path: routes.RESET_PASSWORD.path,
    requiredAuthorization: false,
    requiredPermissions: [],
    requiredRoles: [],
    elements: [ResetPasswordPage],
  },
];
