export interface Route {
  path: string;
  name: string;
}
export const routes = {
  HOME: {
    path: "/dashboard",
    name: "Home",
  },
  PROFILE: {
    path: "/profile",
    name: "Mi perfil",
  },
  PROJECTS: {
    path: "/projects",
    name: "Projects",
  },
  WORKSPACE_TASKS: {
    path: "/workspace/tasks",
    name: "Mis tareas",
  },
  WORKSPACE_PROJECTS: {
    path: "/workspace/projects",
    name: "Proyectos a mi cargo",
  },
  TEMPLATES: {
    path: "/templates",
    name: "Plantillas",
  },
  TEMPLATESCREATE: {
    path: "/templates/create-templates",
    name: "Crear Plantillas",
  },
  LOGIN: {
    path: "/",
    name: "Login",
  },
  REGISTER: {
    path: "/register",
    name: "Register",
  },
  ACTIVATE: {
    path: "/activate/:email",
    name: "Activate",
  },

  PROJECTS_BOARD: {
    path: "/projects",
    name: "Project Board",
  },

  ARCHIVED_PROJECTS: {
    path: "/projects/archived-projects",
    name: "Proyectos Archivados",
  },
  RESET_PASSWORD: {
    path: "/reset-password/:uid/:token",
    name: "Reset Password",
  },
};
