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

  // Load initial orders
  useEffect(() => {
    loadOrders();
  }, []);

  // Listen for updates from shipper
  useOrderUpdates((update) => {
    // When shipper updates a delivery status, update the corresponding order
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.trackingNumber === update.trackingNumber
          ? {
              ...order,
              status: update.orderStatus,
              updateTime: update.updateTime,
              updateBy: update.updateBy,
            }
          : order,
      ),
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
      <h1 className='text-2xl font-bold mb-6'>Orders Management</h1>

      {loading ? (
        <div>Loading orders...</div>
      ) : (
        <div className='grid gap-4'>
          {orders.map((order) => (
            <div
              key={order.id}
              className='border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow'
            >
              <div className='flex justify-between items-start'>
                <div>
                  <h3 className='font-semibold'>Order #{order.id}</h3>
                  <p className='text-gray-600'>{order.customerName}</p>
                  <p className='text-sm text-gray-500'>
                    Status: <span className='font-medium'>{order.status}</span>
                  </p>
                  {order.trackingNumber && (
                    <p className='text-sm text-gray-500'>Tracking: {order.trackingNumber}</p>
                  )}
                </div>
                <div className='text-right'>
                  <p className='font-medium'>{order.totalAmount.toLocaleString('vi-VN')}₫</p>
                  {order.updateTime && (
                    <p className='text-xs text-gray-500'>
                      Last updated: {new Date(order.updateTime).toLocaleString()}
                      {order.updateBy && ` by ${order.updateBy}`}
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
