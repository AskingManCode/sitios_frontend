import { useMemo } from 'react';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Barra de paginación compacta reutilizable con ventana de ±2 páginas.
 * Permanece visible siempre; cuando solo existe 1 página se muestra inactiva.
 * Si recibe `totalItems`, muestra además el resumen del rango visible a la izquierda.
 */
export function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 10,
  onPageChange,
  ariaLabel = 'Paginación',
  className = '',
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const hasMultiplePages = safeTotalPages > 1;

  const visiblePages = useMemo(() => {
    const start = Math.max(1, safeCurrentPage - 2);
    const end = Math.min(safeTotalPages, safeCurrentPage + 2);
    const range: number[] = [];
    for (let i = start; i <= end; i++) {
      range.push(i);
    }
    return range;
  }, [safeCurrentPage, safeTotalPages]);

  const summaryText = useMemo(() => {
    if (typeof totalItems !== 'number') return null;
    if (totalItems <= 0) {
      return 'Mostrando 0 registros';
    }
    const start = (safeCurrentPage - 1) * pageSize + 1;
    const end = Math.min(totalItems, safeCurrentPage * pageSize);
    return `Mostrando ${start}–${end} de ${totalItems} registros (Página ${safeCurrentPage} de ${safeTotalPages})`;
  }, [pageSize, safeCurrentPage, totalItems, safeTotalPages]);

  return (
    <nav
      aria-label={ariaLabel}
      className={`d-flex flex-wrap align-items-center gap-2 mt-3 ${summaryText ? 'justify-content-between' : 'justify-content-end'} ${className}`.trim()}
    >
      {summaryText && <span className="text-muted small">{summaryText}</span>}

      <ul className="pagination pagination-sm justify-content-end mb-0 crud-pagination">
        <li className={`page-item ${!hasMultiplePages || safeCurrentPage === 1 ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            aria-label="Anterior"
            disabled={!hasMultiplePages || safeCurrentPage === 1}
            onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>
        </li>

        {visiblePages.map((pageNumber) => {
          const isCurrent = hasMultiplePages && pageNumber === safeCurrentPage;

          return (
            <li
              key={pageNumber}
              className={`page-item ${isCurrent ? 'active' : ''} ${!hasMultiplePages ? 'disabled' : ''}`.trim()}
            >
              <button
                type="button"
                className="page-link"
                disabled={!hasMultiplePages}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </button>
            </li>
          );
        })}

        <li
          className={`page-item ${!hasMultiplePages || safeCurrentPage === safeTotalPages ? 'disabled' : ''}`}
        >
          <button
            type="button"
            className="page-link"
            aria-label="Siguiente"
            disabled={!hasMultiplePages || safeCurrentPage === safeTotalPages}
            onClick={() => onPageChange(Math.min(safeTotalPages, safeCurrentPage + 1))}
          >
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
