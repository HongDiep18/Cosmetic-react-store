interface Column {
  key: string;
  label: string;
  render?: (row: any) => React.ReactNode;
}

interface TableProps<T extends Record<string, unknown>> {
  columns: Column[];
  data: T[];
}

export default function Table<T extends Record<string, unknown>>({ columns, data }: TableProps<T>) {
  const getStatusColor = (status: string) => {
    if (status.includes('Đã giao') || status.includes('Hoạt động') || status.includes('Đã duyệt')) {
      return 'bg-success/20 text-success';
    }
    if (status.includes('Đang') || status.includes('Chờ')) {
      return 'bg-warning/20 text-warning';
    }
    if (status.includes('Hủy') || status.includes('Vô hiệu')) {
      return 'bg-danger/20 text-danger';
    }
    if (status.includes('Sắp hết')) {
      return 'bg-warning/20 text-warning';
    }
    return 'bg-surface-light text-foreground';
  };

  return (
    <div className='bg-surface border border-border rounded-lg overflow-hidden w-full'>
      <div className='w-full'>
        <table className='w-full table-fixed min-w-full'>
          <colgroup>
            {columns.map((column) => {
              let width = 'auto';
              if (column.key === 'id') width = '8%';
              else if (column.key === 'name') width = '20%';
              else if (column.key === 'category') width = '12%';
              else if (column.key === 'price') width = '10%';
              else if (column.key === 'stock') width = '8%';
              else if (column.key === 'rating') width = '10%';
              else if (column.key === 'status') width = '12%';
              else if (column.key === 'actions') width = '20%';
              return <col key={column.key} style={{ width }} />;
            })}
          </colgroup>
          <thead>
            <tr className='border-b border-border bg-surface-light'>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`py-3 px-3 text-sm font-semibold text-foreground-muted ${
                    column.key === 'actions' ? 'text-center' : 'text-left'
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr
                key={idx}
                className='border-b border-border hover:bg-surface-light transition-colors'
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`py-3 px-3 text-sm text-foreground ${
                      column.key === 'actions' ? 'text-center' : ''
                    }`}
                  >
                    {column.render
                      ? column.render(row)
                      : (() => {
                          const cell = row[column.key] as unknown;
                          // Xử lý rating với icon
                          if (typeof cell === 'string' && cell.includes('⭐'))
                            return <span>{cell}</span>;
                          // Xử lý status badge (giữ nguyên)
                          if (
                            typeof cell === 'string' &&
                            (cell.includes('Đã') ||
                              cell.includes('Đang') ||
                              cell.includes('Chờ') ||
                              cell.includes('Hoạt') ||
                              cell.includes('Vô') ||
                              cell.includes('Sắp') ||
                              cell.includes('Có sẵn') ||
                              cell.includes('Hết hàng'))
                          ) {
                            return (
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                  cell,
                                )}`}
                              >
                                {cell}
                              </span>
                            );
                          }
                          // Truncate text dài với "..." cho các cột khác
                          if (typeof cell === 'string' && cell.length > 30) {
                            return (
                              <span className='truncate block max-w-xs' title={cell}>
                                {cell}
                              </span>
                            );
                          }
                          return cell as React.ReactNode;
                        })()}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
