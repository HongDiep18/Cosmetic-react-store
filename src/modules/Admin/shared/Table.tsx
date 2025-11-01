interface Column {
  key: string;
  label: string;
}

interface TableProps<T extends Record<string, unknown>> {
  columns: Column[];
  data: T[];
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
}

export default function Table<T extends Record<string, unknown>>({
  columns,
  data,
  onView,
  onEdit,
}: TableProps<T>) {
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
    <div className='bg-surface border border-border rounded-lg overflow-hidden'>
      <div className='overflow-x-auto'>
        <table className='w-full'>
          <thead>
            <tr className='border-b border-border bg-surface-light'>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className='text-left py-4 px-6 text-sm font-semibold text-foreground-muted'
                >
                  {column.label}
                </th>
              ))}
              <th className='text-left py-4 px-6 text-sm font-semibold text-foreground-muted'>
                Hành động
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr
                key={idx}
                className='border-b border-border hover:bg-surface-light transition-colors'
              >
                {columns.map((column) => (
                  <td key={column.key} className='py-4 px-6 text-sm text-foreground'>
                    {(() => {
                      const cell = row[column.key] as unknown;
                      if (typeof cell === 'string' && cell.includes('⭐'))
                        return <span>{cell}</span>;
                      if (
                        typeof cell === 'string' &&
                        (cell.includes('Đã') ||
                          cell.includes('Đang') ||
                          cell.includes('Chờ') ||
                          cell.includes('Hoạt') ||
                          cell.includes('Vô') ||
                          cell.includes('Sắp'))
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
                      return cell as React.ReactNode;
                    })()}
                  </td>
                ))}
                <td className='py-4 px-6 text-sm'>
                  <div className='flex gap-2'>
                    {row.actions ? (
                      (row.actions as React.ReactNode)
                    ) : (
                      <>
                        <button className='text-primary hover:text-primary-light transition-colors'>
                          Xem
                        </button>
                        <button className='text-primary hover:text-primary-light transition-colors'>
                          Sửa
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
