import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import OrderStatusStepper, { OrderStatus } from '~/modules/Customer/component/OrderStatusStepper';
import { getMyOrdersHydrated } from '~/modules/Customer/api/orders.api';
import type { Order } from '~/types/product';

export default function OrderDetailView() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const orders = await getMyOrdersHydrated();
        const match = orders.find((o: any) => (o._id || o.OrderID || o.id) === orderId);
        if (!match) {
          setError('Không tìm thấy đơn hàng');
          setOrder(null);
        } else {
          setOrder(match as Order);
        }
      } catch (e: any) {
        setError(e?.message || 'Lỗi tải đơn hàng');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [orderId]);

  function mapStatus(s: any): OrderStatus {
    const st = String(s || '').toLowerCase();
    if (st === 'pending') return 'Pending';
    if (st === 'confirmed') return 'Confirmed';
    if (st === 'processing') return 'Processing';
    if (st === 'shipped') return 'Shipped';
    if (st === 'delivered') return 'Delivered';
    if (st === 'cancelled' || st === 'canceled') return 'Cancelled';
    return 'Pending';
  }

  if (loading) return <div className='p-6'>Đang tải...</div>;
  if (error) return <div className='p-6 text-red-600'>{error}</div>;
  if (!order) return <div className='p-6'>Không có đơn hàng</div>;

  const status = mapStatus((order as any).Status);

  return (
    <div className='min-h-screen py-8 bg-gray-50'>
      <div className='container mx-auto px-4'>
        <div className='max-w-3xl mx-auto bg-white p-6 rounded-lg shadow'>
          <div className='flex items-center justify-between mb-4'>
            <div>
              <h2 className='text-xl font-semibold'>Chi tiết đơn hàng</h2>
              <div className='text-sm text-gray-600'>
                Mã: {(order as any).OrderID || (order as any)._id}
              </div>
            </div>
            <Link to='/profile?tab=orders' className='text-sm text-blue-600'>
              Quay lại danh sách
            </Link>
          </div>

          <OrderStatusStepper currentStatus={status} timestamps={{}} />

          <div className='mt-6'>
            <h3 className='font-semibold mb-2'>Sản phẩm</h3>
            <div className='space-y-3'>
              {order.Items.map((it: any) => (
                <div
                  key={it.Product.ProductID || it.Product._id}
                  className='flex items-center gap-4'
                >
                  <img
                    src={it.Product.Image || ''}
                    alt={it.Product.ProductName}
                    className='w-16 h-16 object-cover rounded'
                  />
                  <div className='flex-1'>
                    <div className='font-medium'>{it.Product.ProductName}</div>
                    <div className='text-sm text-gray-600'>Số lượng: {it.Quantity}</div>
                  </div>
                  <div className='font-medium'>
                    {(it.Product.Price * it.Quantity).toLocaleString('vi-VN')}₫
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
