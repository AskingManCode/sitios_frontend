import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PageHeaderCardProps {
  title?: string;
  createTo?: string;
  createLabel?: string;
  createIconClass?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * Tarjeta de encabezado superior con borde izquierdo azul para pantallas CRUD.
 */
export function PageHeaderCard({
  title,
  createTo,
  createLabel,
  createIconClass = 'bi-file-earmark',
  className = '',
  children,
}: PageHeaderCardProps) {
  return (
    <div className={`card border-0 shadow-sm mb-4 crud-header-card ${className}`.trim()}>
      <div className="card-body py-3">
        {title && <h1 className="h5 fw-bold mb-3">{title}</h1>}

        {createTo && createLabel && (
          <Link to={createTo} className="btn btn-sm btn-nuevo">
            <i className={`bi ${createIconClass} me-1`} aria-hidden="true" />
            {createLabel}
          </Link>
        )}

        {children}
      </div>
    </div>
  );
}
