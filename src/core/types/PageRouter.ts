import { ElementType, JSX, ReactNode } from "react";

export type elementProps = {
  children: ReactNode;
};

export type page = {
  layout: ({ children }: elementProps) => JSX.Element;
  path: string;
  requiredAuthorization?: boolean;
  requiredPermissions?: string[];
  requiredRoles?: string[];
  elements: ElementType[];
};
