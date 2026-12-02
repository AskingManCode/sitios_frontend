import { useCallback, useEffect, useRef, useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import type { PaginatedResponse, PaginationParams } from '../services/pagination';
import { isApiRequestCanceled } from '../utils/apiError';

interface UsePaginatedListOptions<
  T,
  TFilters extends Record<string, unknown> = Record<string, never>,
> {
  fetcher: (
    params: PaginationParams & Partial<TFilters>,
    signal?: AbortSignal,
  ) => Promise<PaginatedResponse<T>>;
  filters?: TFilters;
  pageSize?: number;
  errorMessage?: string;
}

/**
 * Maneja el estado común de listados paginados CRUD (carga con AbortSignal, filtros,
 * paginación, recarga tras acciones y retroceso de página al eliminar el último registro).
 */
export function usePaginatedList<
  T,
  TFilters extends Record<string, unknown> = Record<string, never>,
>({
  fetcher,
  filters,
  pageSize = 10,
  errorMessage = 'No se pudo cargar la lista de registros.',
}: UsePaginatedListOptions<T, TFilters>) {
  const { notifyApiError } = useNotification();

  const [items, setItems] = useState<T[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const filtersKey = filters ? JSON.stringify(filters) : '';
  const prevFiltersKeyRef = useRef(filtersKey);

  const abortControllerRef = useRef<AbortController | null>(null);

  const loadPage = useCallback(
    async (page: number) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      try {
        const res = await fetcherRef.current(
          {
            ...filtersRef.current,
            pagina: page,
            limite: pageSize,
          } as PaginationParams & Partial<TFilters>,
          controller.signal,
        );
        if (controller.signal.aborted || abortControllerRef.current !== controller) return;
        setItems(res.items ?? []);
        setTotalPages(Math.max(1, res.totalPaginas ?? 1));
        setTotalItems(res.total ?? 0);
      } catch (error) {
        if (isApiRequestCanceled(error) || controller.signal.aborted) return;
        notifyApiError(error, errorMessage);
      } finally {
        if (abortControllerRef.current === controller && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [errorMessage, notifyApiError, pageSize],
  );

  useEffect(() => {
    if (prevFiltersKeyRef.current !== filtersKey) {
      prevFiltersKeyRef.current = filtersKey;
      if (currentPage !== 1) {
        setCurrentPage(1);
        return;
      }
    }

    void loadPage(currentPage);
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, [currentPage, filtersKey, loadPage]);

  const reload = useCallback(() => loadPage(currentPage), [currentPage, loadPage]);

  const handleAfterDelete = useCallback(async () => {
    if (items.length <= 1 && currentPage > 1) {
      setCurrentPage((prev) => Math.max(1, prev - 1));
    } else {
      await loadPage(currentPage);
    }
  }, [currentPage, items.length, loadPage]);

  return {
    items,
    setItems,
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    isLoading,
    reload,
    handleAfterDelete,
  };
}
