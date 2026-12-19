// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiPagedResponse<T = any> {
  // 'T' es el tipo genérico, con 'any' como valor por defecto
  results: T[]; // 'results' ahora puede ser de cualquier tipo, pero puede ser más específico al usar el tipo genérico
  next: string | null;
  previous: string | null;
  count: number;
}
