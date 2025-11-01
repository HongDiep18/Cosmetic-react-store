import { adminOrders } from '~/data/mockData';
import type { AdminOrder } from '~/types/admin';

export default function RecentOrders() {
  const orders: AdminOrder[] = adminOrders;
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Đã giao':
        return 'bg-success/20 text-success';
      case 'Đang xử lý':
        return 'bg-warning/20 text-warning';
      case 'Đang giao':
        return 'bg-primary/20 text-primary';
      default:
        return 'bg-surface-light text-foreground';
    }
  };

  return (
    <div className='bg-surface border border-border rounded-lg p-6'>
      <h3 className='text-lg font-bold text-foreground mb-6'>Đơn hàng gần đây</h3>
      <div className='overflow-x-auto'>
        <table className='w-full'>
          <thead>
            <tr className='border-b border-border'>
              <th className='text-left py-3 px-4 text-sm font-semibold text-foreground-muted'>
                Mã đơn
              </th>
              <th className='text-left py-3 px-4 text-sm font-semibold text-foreground-muted'>
                Khách hàng
              </th>
              <th className='text-left py-3 px-4 text-sm font-semibold text-foreground-muted'>
                Tổng tiền
              </th>
              <th className='text-left py-3 px-4 text-sm font-semibold text-foreground-muted'>
                Trạng thái
              </th>
              <th className='text-left py-3 px-4 text-sm font-semibold text-foreground-muted'>
                Ngày
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className='border-b border-border hover:bg-surface-light transition-colors'
              >
                <td className='py-3 px-4 text-sm font-medium text-primary'>{order.id}</td>
                <td className='py-3 px-4 text-sm text-foreground'>{order.customer}</td>
                <td className='py-3 px-4 text-sm text-foreground font-medium'>{order.amount}</td>
                <td className='py-3 px-4 text-sm'>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      order.orderStatus,
                    )}`}
                  >
                    {order.orderStatus}
                  </span>
                </td>
                <td className='py-3 px-4 text-sm text-foreground-muted'>{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
