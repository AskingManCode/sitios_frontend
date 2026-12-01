import type { Key, ReactNode } from 'react';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => Key;
  loading?: boolean;
  emptyMessage?: string;
  loadingMessage?: string;
  tableClassName?: string;
  responsiveClassName?: string;
}

/**
 * Tabla genérica con encabezado oscuro, filas rayadas, estado de carga y mensaje vacío.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyMessage = 'No hay registros.',
  loadingMessage = 'Cargando...',
  tableClassName = '',
  responsiveClassName = 'crud-table-responsive',
}: DataTableProps<T>) {
  return (
    <div className={`table-responsive ${responsiveClassName}`.trim()}>
      <table
        className={`table table-striped table-hover align-middle mb-0 crud-table ${tableClassName}`.trim()}
      >
        <thead className="table-dark">
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" className={col.headerClassName}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-4 text-muted">
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                />
                {loadingMessage}
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-4 text-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((col) => (
                  <td key={col.key} className={col.cellClassName}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
