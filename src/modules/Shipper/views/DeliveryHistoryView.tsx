import { mockDeliveries } from '../api/mockData';
import { DeliveryStatus } from '~/types/shipper';
import DeliveryDetailModal from '../components/DeliveryDetailModal';
import { useState } from 'react';

export default function DeliveryHistoryView() {
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);

  const completedDeliveries = mockDeliveries.filter(
    (d) => d.status === DeliveryStatus.DELIVERED || d.status === DeliveryStatus.ACCEPTED,
  );

  return (
    <div className='container mx-auto px-4 py-8'>
      <h1 className='text-2xl font-bold mb-6'>Lịch sử giao hàng</h1>

      <div className='space-y-4'>
        {completedDeliveries.length === 0 ? (
          <div className='text-center py-12'>
            <p className='text-gray-500'>Chưa có đơn hàng nào hoàn thành</p>
          </div>
        ) : (
          completedDeliveries.map((delivery) => (
            <div
              key={delivery.id}
              className='bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow'
            >
              <div className='flex items-start justify-between'>
                <div>
                  <span className='inline-block px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 mb-2'>
                    #{delivery.trackingNumber}
                  </span>
                  <h3 className='font-medium text-gray-900'>{delivery.customerName}</h3>
                  <p className='text-gray-500 text-sm mt-1'>{delivery.address}</p>
                </div>
                {delivery.codAmount > 0 && (
                  <div className='text-right'>
                    <p className='text-sm font-medium text-green-600'>
                      Đã thu: {delivery.codAmount.toLocaleString('vi-VN')}đ
                    </p>
                  </div>
                )}
              </div>

              <div className='mt-4 flex justify-end'>
                <button
                  onClick={() => setSelectedDeliveryId(delivery.id)}
                  className='px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md'
                >
                  Chi tiết
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedDeliveryId && (
        <DeliveryDetailModal
          _deliveryId={selectedDeliveryId}
          onClose={() => setSelectedDeliveryId(null)}
        />
      )}
    </div>
  );
}
