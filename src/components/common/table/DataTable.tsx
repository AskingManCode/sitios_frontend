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
  rowClassName?: (row: T) => string | undefined;
  fixedRows?: number;
  loading?: boolean;
  emptyMessage?: string;
  loadingMessage?: string;
  tableClassName?: string;
  responsiveClassName?: string;
}

const DEFAULT_ROW_HEIGHT_PX = 49;

/**
 * Tabla genérica con encabezado oscuro, filas fijas para evitar saltos de altura,
 * estado de carga y mensaje vacío.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  rowClassName,
  fixedRows = 10,
  loading = false,
  emptyMessage = 'No hay registros.',
  loadingMessage = 'Cargando...',
  tableClassName = '',
  responsiveClassName = 'crud-table-responsive',
}: DataTableProps<T>) {
  const emptyFillerCount =
    !loading && data.length > 0 && fixedRows > data.length ? fixedRows - data.length : 0;

  const placeholderRowStyle =
    fixedRows > 0 ? { height: `${fixedRows * DEFAULT_ROW_HEIGHT_PX}px` } : undefined;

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
              <td
                colSpan={columns.length}
                className="text-center text-muted"
                style={placeholderRowStyle}
              >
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
              <td
                colSpan={columns.length}
                className="text-center text-muted"
                style={placeholderRowStyle}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            <>
              {data.map((row) => (
                <tr key={rowKey(row)} className={rowClassName?.(row)}>
                  {columns.map((col) => (
                    <td key={col.key} className={col.cellClassName}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
              {Array.from({ length: emptyFillerCount }, (_, index) => (
                <tr
                  key={`empty-row-${index}`}
                  className="crud-table-empty-row"
                  aria-hidden="true"
                >
                  <td colSpan={columns.length}>&nbsp;</td>
                </tr>
              ))}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}
