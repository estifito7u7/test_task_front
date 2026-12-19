export interface Route {
  path: string;
  name: string;
  params?: Record<string, string>; // Si necesitas manejar parámetros dinámicos
}
