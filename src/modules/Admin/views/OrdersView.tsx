import { useEffect, useState } from 'react';
import { useOrderUpdates } from '../hooks/useOrderUpdates';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  status: string;
  customerName: string;
  totalAmount: number;
  items: OrderItem[];
  trackingNumber?: string;
  updateTime?: string;
  updateBy?: string;
}

export default function OrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // Tải đơn hàng ban đầu
  useEffect(() => {
    loadOrders();
  }, []);

  // Lắng nghe các cập nhật từ shipper qua SSE
  useOrderUpdates((update) => {
    if (!update) return; // Kiểm tra update không rỗng

    // Khi shipper cập nhật trạng thái giao hàng, cập nhật đơn hàng tương ứng
    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        // Nếu tracking number khớp, cập nhật thông tin đơn hàng
        if (order.trackingNumber === update.trackingNumber && update.trackingNumber) {
          return {
            ...order,
            status: update.orderStatus || update.status || order.status,
            updateTime: update.updateTime,
            updateBy: update.updateBy,
          } as Order;
        }
        return order;
      }),
    );
  });

  async function loadOrders() {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/orders');
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='p-6'>
      <h1 className='text-2xl font-bold mb-6'>Quản lý Đơn hàng</h1>

      {loading ? (
        <div>Đang tải danh sách đơn hàng...</div>
      ) : (
        <div className='grid gap-4'>
          {orders.map((order) => (
            <div
              key={order.id}
              className='border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow'
            >
              <div className='flex justify-between items-start'>
                <div>
                  <h3 className='font-semibold'>Đơn hàng #{order.id}</h3>
                  <p className='text-gray-600'>{order.customerName}</p>
                  <p className='text-sm text-gray-500'>
                    Trạng thái: <span className='font-medium'>{order.status}</span>
                  </p>
                  {order.trackingNumber && (
                    <p className='text-sm text-gray-500'>Mã theo dõi: {order.trackingNumber}</p>
                  )}
                </div>
                <div className='text-right'>
                  <p className='font-medium'>{order.totalAmount.toLocaleString('vi-VN')}₫</p>
                  {order.updateTime && (
                    <p className='text-xs text-gray-500'>
                      Cập nhật lần cuối: {new Date(order.updateTime).toLocaleString()}
                      {order.updateBy && ` bởi ${order.updateBy}`}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
