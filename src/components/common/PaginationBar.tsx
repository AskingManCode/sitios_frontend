import { useMemo } from 'react';

interface PaginationBarProps {
  paginaActual: number;
  totalPaginas: number;
  totalRegistros?: number;
  limite?: number;
  onPageChange: (pagina: number) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Barra de paginación compacta reutilizable con ventana de ±2 páginas.
 * Permanece visible siempre; cuando solo existe 1 página se muestra inactiva.
 * Si recibe `totalRegistros`, muestra además el resumen del rango visible a la izquierda.
 */
export function PaginationBar({
  paginaActual,
  totalPaginas,
  totalRegistros,
  limite = 10,
  onPageChange,
  ariaLabel = 'Paginación',
  className = '',
}: PaginationBarProps) {
  const totalSeguro = Math.max(1, totalPaginas);
  const paginaSegura = Math.min(Math.max(1, paginaActual), totalSeguro);
  const requierePaginacion = totalSeguro > 1;

  const paginasVisibles = useMemo(() => {
    const inicio = Math.max(1, paginaSegura - 2);
    const fin = Math.min(totalSeguro, paginaSegura + 2);
    const rango: number[] = [];
    for (let i = inicio; i <= fin; i++) {
      rango.push(i);
    }
    return rango;
  }, [paginaSegura, totalSeguro]);

  const resumenTexto = useMemo(() => {
    if (typeof totalRegistros !== 'number') return null;
    if (totalRegistros <= 0) {
      return 'Mostrando 0 registros';
    }
    const inicio = (paginaSegura - 1) * limite + 1;
    const fin = Math.min(totalRegistros, paginaSegura * limite);
    return `Mostrando ${inicio}–${fin} de ${totalRegistros} registros (Página ${paginaSegura} de ${totalSeguro})`;
  }, [limite, paginaSegura, totalRegistros, totalSeguro]);

  return (
    <nav
      aria-label={ariaLabel}
      className={`d-flex flex-wrap align-items-center gap-2 mt-3 ${resumenTexto ? 'justify-content-between' : 'justify-content-end'} ${className}`.trim()}
    >
      {resumenTexto && <span className="text-muted small">{resumenTexto}</span>}

      <ul className="pagination pagination-sm justify-content-end mb-0 crud-pagination">
        <li className={`page-item ${!requierePaginacion || paginaSegura === 1 ? 'disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            aria-label="Anterior"
            disabled={!requierePaginacion || paginaSegura === 1}
            onClick={() => onPageChange(Math.max(1, paginaSegura - 1))}
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>
        </li>

        {paginasVisibles.map((numeroPagina) => {
          const isCurrent = requierePaginacion && numeroPagina === paginaSegura;

          return (
            <li
              key={numeroPagina}
              className={`page-item ${isCurrent ? 'active' : ''} ${!requierePaginacion ? 'disabled' : ''}`.trim()}
            >
              <button
                type="button"
                className="page-link"
                disabled={!requierePaginacion}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => onPageChange(numeroPagina)}
              >
                {numeroPagina}
              </button>
            </li>
          );
        })}

        <li
          className={`page-item ${!requierePaginacion || paginaSegura === totalSeguro ? 'disabled' : ''}`}
        >
          <button
            type="button"
            className="page-link"
            aria-label="Siguiente"
            disabled={!requierePaginacion || paginaSegura === totalSeguro}
            onClick={() => onPageChange(Math.min(totalSeguro, paginaSegura + 1))}
          >
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
