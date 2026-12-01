import type { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  headerVariant?: 'card-header' | 'divider';
  bodyClassName?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Tarjeta de sección reutilizable para listados (card-header) y formularios (divider).
 */
export function SectionCard({
  title,
  headerVariant = 'card-header',
  bodyClassName = 'p-4',
  className = '',
  children,
}: SectionCardProps) {
  if (headerVariant === 'divider') {
    return (
      <div className={`card shadow-sm border-0 ${className}`.trim()}>
        <div className={`card-body ${bodyClassName}`.trim()}>
          <div className="mb-4 pb-3 border-bottom">
            <h5 className="fw-bold mb-0 crud-section-title">{title}</h5>
          </div>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={`card shadow-sm border-0 ${className}`.trim()}>
      <div className="card-header bg-white py-3">
        <h5 className="h5 fw-bold mb-0 crud-section-title">{title}</h5>
      </div>
      <div className={`card-body ${bodyClassName}`.trim()}>{children}</div>
    </div>
  );
}
