import type { PaginatedResponse, PaginationParams } from './pagination';

export function aRespuestaPaginada<T>(
  data: T[] | PaginatedResponse<T>,
  params: PaginationParams,
): PaginatedResponse<T> {
  if (!Array.isArray(data)) return data;

  const pagina = Math.max(1, params.pagina ?? 1);
  const limite = Math.max(1, params.limite ?? 10);
  const inicio = (pagina - 1) * limite;

  return {
    items: data.slice(inicio, inicio + limite),
    total: data.length,
    pagina,
    totalPaginas: Math.max(1, Math.ceil(data.length / limite)),
  };
}
