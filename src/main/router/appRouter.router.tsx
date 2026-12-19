/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Route,
  BrowserRouter,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useEffect } from "react";
import { notify } from "@/core/ui/components/NotifyToast";
import { page } from "@/core/types/PageRouter";
import RoutesWithNotFound from "./components/routesWithNotFound";
// Routes
import { HomeRoutes } from "@/modules/home/presentation/router/HomeRouter";
import { AuthentificationRoutes } from "@/modules/authentification/presentation/router/AuthentificationRouter";
import { ProjectsRoutes } from "@/modules/projects/presentation/router/ProjectsRouter";
import { WorkspaceRoutes } from "@/modules/workspace/presentation/router/WorkspaceRouter";

import { TemplatesRoutes } from "@/modules/templates/presentation/router/TemplateRouter";
import { ArchivedProjectsRoutes } from "@/modules/archived/presentation/router/ArchivedProjectsRouter";
import { PrivateRoute } from "./components/PrivateRoute";
function ApiAccessListener() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const forbidden = () => {
      if (location.pathname !== "/403")
        navigate("/403", {
          replace: true,
          state: { from: location.pathname + location.search },
        });
    };
    let lastNotice = 0;
    const rateLimited = () => {
      if (Date.now() - lastNotice < 10000) return;
      lastNotice = Date.now();
      notify.error(
        "Se alcanzó el límite de solicitudes del servidor. Espera antes de volver a intentar; iniciar sesión de nuevo no elimina ese límite.",
      );
    };
    window.addEventListener("api:forbidden", forbidden);
    window.addEventListener("api:rate-limited", rateLimited);
    return () => {
      window.removeEventListener("api:forbidden", forbidden);
      window.removeEventListener("api:rate-limited", rateLimited);
    };
  }, [location.pathname, location.search, navigate]);
  return null;
}
function AppRouter() {
  let pages: page[] = [];
  pages = pages.concat(
    AuthentificationRoutes,
    HomeRoutes,
    ProjectsRoutes,
    TemplatesRoutes,
    ArchivedProjectsRoutes,
    WorkspaceRoutes,
  );
  return (
    <BrowserRouter>
      <ApiAccessListener />
      <RoutesWithNotFound>
        {pages.map((page, index) => (
          <Route
            key={index}
            path={page.path}
            element={
              page.requiredAuthorization ? (
                <PrivateRoute>
                  <page.layout>
                    {page.elements.map((Element, i) => (
                      <Element key={i} />
                    ))}
                  </page.layout>
                </PrivateRoute>
              ) : (
                <page.layout>
                  {page.elements.map((Element, i) => (
                    <Element key={i} />
                  ))}
                </page.layout>
              )
            }
          />
        ))}
      </RoutesWithNotFound>
    </BrowserRouter>
  );
}

export default AppRouter;
