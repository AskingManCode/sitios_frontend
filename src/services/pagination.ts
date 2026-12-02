export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  pagina: number;
  totalPaginas: number;
}

export interface PaginationParams {
  pagina?: number;
  limite?: number;
}
