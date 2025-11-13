import React from 'react';
import { useParams, Link } from 'react-router-dom';
import OrderStatusStepper from '../component/OrderStatusStepper';

export default function OrderSuccessView() {
  const { orderId } = useParams();

  // For now we'll show the initial state "Pending" and provide the orderId.
  // Later this can call an API to fetch current status and timestamps.
  return (
    <div className='min-h-screen py-12 bg-gray-50'>
      <div className='container mx-auto px-4'>
        <div className='max-w-2xl mx-auto bg-white rounded-lg shadow p-6'>
          <h2 className='text-2xl font-semibold mb-3'>Đặt hàng thành công</h2>
          <p className='text-gray-600 mb-4'>
            Mã đơn hàng của bạn: <strong>{orderId || '—'}</strong>
          </p>

          <div className='mb-6'>
            <OrderStatusStepper currentStatus={'Pending'} />
          </div>

          <div className='flex gap-3'>
            <Link to='/' className='px-4 py-2 rounded-md bg-gray-900 text-white'>
              Tiếp tục mua sắm
            </Link>
            <Link to='/profile?tab=orders' className='px-4 py-2 rounded-md border'>
              Xem đơn hàng của tôi
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
