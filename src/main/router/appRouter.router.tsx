/* eslint-disable @typescript-eslint/no-explicit-any */
import { Route, BrowserRouter } from "react-router-dom";
import { page } from "@/core/types/PageRouter";
import RoutesWithNotFound from "./components/routesWithNotFound";
// Routes
import { HomeRoutes } from "@/modules/home/presentation/router/HomeRouter";
import { AuthentificationRoutes } from "@/modules/authentification/presentation/router/AuthentificationRouter";
import { ProjectsRoutes } from "@/modules/projects/presentation/router/ProjectsRouter";
import { TemplatesRoutes } from "@/modules/templates/presentation/router/TemplateRouter";
import { ArchivedProjectsRoutes } from "@/modules/archived/presentation/router/ArchivedProjectsRouter";
import { PrivateRoute } from "./components/PrivateRoute";
function AppRouter() {
	let pages: page[] = [];
	pages = pages.concat(AuthentificationRoutes , HomeRoutes , ProjectsRoutes , TemplatesRoutes ,ArchivedProjectsRoutes);
	return (
	<BrowserRouter>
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
