import { useState } from 'react';
import { DeliveryDetailModal } from './DetailDelivery';
import { mockDeliveries } from '../api/mockData';
import { DeliveryStatus } from '~/types/shipper';

export default function DeliveryList() {
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DeliveryStatus>(DeliveryStatus.PENDING);

  const filteredDeliveries = mockDeliveries.filter((d) => d.status === activeTab);

  return (
    <div className='container mx-auto px-4 py-8'>
      {/* Tabs */}
      <div className='flex border-b border-gray-200 mb-6'>
        <button
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === DeliveryStatus.PENDING
              ? 'border-b-2 border-pink-500 text-pink-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab(DeliveryStatus.PENDING)}
        >
          Chờ lấy hàng
        </button>
        <button
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === DeliveryStatus.IN_TRANSIT
              ? 'border-b-2 border-pink-500 text-pink-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab(DeliveryStatus.IN_TRANSIT)}
        >
          Đang giao
        </button>
        <button
          className={`px-4 py-2 font-medium text-sm ${
            activeTab === DeliveryStatus.DELIVERED
              ? 'border-b-2 border-pink-500 text-pink-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab(DeliveryStatus.DELIVERED)}
        >
          Đã giao
        </button>
      </div>

      {/* Delivery Cards */}
      <div className='space-y-4'>
        {filteredDeliveries.length === 0 ? (
          <div className='text-center py-8'>
            <p className='text-gray-500'>Không có đơn hàng nào</p>
          </div>
        ) : (
          filteredDeliveries.map((delivery) => (
            <div
              key={delivery.id}
              className='bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow'
            >
              <div className='flex items-start justify-between'>
                <div>
                  <p className='text-sm text-gray-500'>#{delivery.trackingNumber}</p>
                  <h3 className='font-semibold mt-1'>{delivery.customerName}</h3>
                  <p className='text-sm text-gray-600 mt-1'>{delivery.address}</p>
                </div>
                <div className='text-right'>
                  {delivery.codAmount > 0 && (
                    <p className='text-sm font-medium text-red-600'>
                      COD: {delivery.codAmount.toLocaleString('vi-VN')}đ
                    </p>
                  )}
                </div>
              </div>
              <div className='mt-4 flex justify-end gap-2'>
                <button
                  onClick={() => setSelectedDeliveryId(delivery.id)}
                  className='px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50'
                >
                  Chi tiết
                </button>
                <button className='px-3 py-1.5 text-sm bg-pink-600 text-white rounded hover:bg-pink-700'>
                  Đang giao
                </button>
                <button className='px-3 py-1.5 text-sm bg-pink-600 text-white rounded hover:bg-pink-700'>
                  Đã giao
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
