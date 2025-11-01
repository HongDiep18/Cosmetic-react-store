import { dataRevenue as data } from '../../constants';

export default function RevenueChart() {
  const maxRevenue = Math.max(...data.map((d) => d.revenue));

  return (
    <div className='bg-surface border border-border rounded-lg p-6'>
      <h3 className='text-lg font-bold text-foreground mb-6'>Doanh thu 7 ngày qua</h3>
      <div className='space-y-4'>
        {data.map((item) => (
          <div key={item.day} className='flex items-center gap-4'>
            <span className='w-8 text-sm font-medium text-foreground-muted'>{item.day}</span>
            <div className='flex-1 bg-surface-light rounded-full h-2 overflow-hidden'>
              <div
                className='bg-primary h-full rounded-full transition-all'
                style={{ width: `${(item.revenue / maxRevenue) * 100}%` }}
              />
            </div>
            <span className='w-16 text-right text-sm text-foreground-muted'>
              ₫{(item.revenue / 1000).toFixed(0)}k
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
