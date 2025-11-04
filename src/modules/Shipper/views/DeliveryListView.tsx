import { useState } from 'react';
import { mockDeliveries } from '../api/mockData';
import DeliveryDetailModal from '../components/DeliveryDetailModal';
import { Delivery, DeliveryStatus } from '~/types/shipper';

export default function DeliveryListView() {
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<DeliveryStatus>(DeliveryStatus.PENDING);

  // keep a local copy so UI can update immediately (mocked behaviour)
  const [deliveries, setDeliveries] = useState<Delivery[]>(mockDeliveries);

  const filteredDeliveries = deliveries.filter((d: Delivery) => d.status === activeStatus);

  const statusLabels = {
    [DeliveryStatus.PENDING]: 'Chờ lấy hàng',
    [DeliveryStatus.IN_TRANSIT]: 'Đang giao',
    [DeliveryStatus.DELIVERED]: 'Đã giao',
    // [DeliveryStatus.ACCEPTED]: 'Đã nhận',
    [DeliveryStatus.FAILED]: 'Thất bại',
  };

  const handleSelectDelivery = (id: string) => {
    setSelectedDeliveryId(id);
  };

  const handleMarkFailed = (id: string) => {
    setDeliveries((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: DeliveryStatus.FAILED } : d)),
    );
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Tab Navigation */}
        <nav className='flex space-x-4 mb-8 border-b border-gray-200'>
          {Object.entries(statusLabels).map(([status, label]) => (
            <button
              key={status}
              onClick={() => setActiveStatus(status as DeliveryStatus)}
              className={`px-4 py-2 text-sm font-medium ${
                activeStatus === status
                  ? 'border-b-2 border-pink-500 text-pink-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Delivery List */}
        <div className='space-y-4'>
          {filteredDeliveries.length === 0 ? (
            <div className='text-center py-12'>
              <p className='text-gray-500'>Không có đơn hàng nào</p>
            </div>
          ) : (
            filteredDeliveries.map((delivery) => (
              <div
                key={delivery.id}
                className='bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow'
              >
                <div className='flex items-start justify-between'>
                  <div>
                    <span className='inline-block px-2 py-1 text-xs font-semibold rounded-full bg-pink-100 text-pink-800 mb-2'>
                      #{delivery.trackingNumber}
                    </span>
                    <h3 className='font-medium text-gray-900'>{delivery.customerName}</h3>
                    <p className='text-gray-500 text-sm mt-1'>{delivery.address}</p>
                  </div>
                  {delivery.codAmount > 0 && (
                    <div className='text-right'>
                      <p className='text-sm font-medium text-red-600'>
                        Tổng tiền thu hộ: {delivery.codAmount.toLocaleString('vi-VN')}đ
                      </p>
                    </div>
                  )}
                </div>

                <div className='mt-4 flex justify-end space-x-3'>
                  <button
                    onClick={() => handleSelectDelivery(delivery.id)}
                    className='px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md'
                  >
                    Chi tiết
                  </button>

                  {delivery.status === DeliveryStatus.PENDING && (
                    <>
                      <button className='px-4 py-2 text-sm text-white bg-pink-600 hover:bg-pink-700 rounded-md'>
                        Đã lấy hàng
                      </button>
                      <button
                        onClick={() => handleMarkFailed(delivery.id)}
                        className='px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md'
                      >
                        Thất bại
                      </button>
                    </>
                  )}

                  {delivery.status === DeliveryStatus.IN_TRANSIT && (
                    <button
                      onClick={() => handleMarkFailed(delivery.id)}
                      className='px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md'
                    >
                      Thất bại
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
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
