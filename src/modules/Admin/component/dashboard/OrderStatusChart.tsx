export default function OrderStatusChart() {
  const statuses = [
    { name: 'Đang xử lý', count: 45, color: 'bg-warning', percentage: 35 },
    { name: 'Đã giao', count: 78, color: 'bg-success', percentage: 60 },
    { name: 'Đã hủy', count: 12, color: 'bg-danger', percentage: 5 },
  ];

  return (
    <div className='bg-surface border border-border rounded-lg p-6'>
      <h3 className='text-lg font-bold text-foreground mb-6'>Trạng thái Đơn hàng</h3>
      <div className='space-y-4'>
        {statuses.map((status) => (
          <div key={status.name}>
            <div className='flex items-center justify-between mb-2'>
              <span className='text-sm font-medium text-foreground'>{status.name}</span>
              <span className='text-sm text-foreground-muted'>{status.count}</span>
            </div>
            <div className='w-full bg-surface-light rounded-full h-2 overflow-hidden'>
              <div
                className={`${status.color} h-full rounded-full`}
                style={{ width: `${status.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
