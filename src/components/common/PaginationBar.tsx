import { useMemo } from 'react';

interface PaginationBarProps {
  paginaActual: number;
  totalPaginas: number;
  onPageChange: (pagina: number) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Barra de paginación compacta reutilizable con ventana de ±2 páginas.
 */
export function PaginationBar({
  paginaActual,
  totalPaginas,
  onPageChange,
  ariaLabel = 'Paginación',
  className = '',
}: PaginationBarProps) {
  const paginaSegura = Math.min(Math.max(1, paginaActual), Math.max(1, totalPaginas));

  const paginasVisibles = useMemo(() => {
    const inicio = Math.max(1, paginaSegura - 2);
    const fin = Math.min(totalPaginas, paginaSegura + 2);
    const rango: number[] = [];
    for (let i = inicio; i <= fin; i++) {
      rango.push(i);
    }
    return rango;
  }, [paginaSegura, totalPaginas]);

  if (totalPaginas <= 1) {
    return null;
  }

  return (
    <nav aria-label={ariaLabel} className={`mt-3 ${className}`.trim()}>
      <ul className="pagination pagination-sm justify-content-end mb-0 crud-pagination">
        <li className={`page-item ${paginaSegura === 1 ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            aria-label="Anterior"
            disabled={paginaSegura === 1}
            onClick={() => onPageChange(Math.max(1, paginaSegura - 1))}
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>
        </li>

        {paginasVisibles.map((numeroPagina) => (
          <li
            key={numeroPagina}
            className={`page-item ${numeroPagina === paginaSegura ? 'active' : ''}`}
          >
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(numeroPagina)}
            >
              {numeroPagina}
            </button>
          </li>
        ))}

        <li className={`page-item ${paginaSegura === totalPaginas ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            aria-label="Siguiente"
            disabled={paginaSegura === totalPaginas}
            onClick={() => onPageChange(Math.min(totalPaginas, paginaSegura + 1))}
          >
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
