import { useState, useEffect } from 'react';
import { getDeliveries, updateDeliveryStatus } from '../api/shipper.api';
import type { Delivery } from '~/types/shipper';
import { DeliveryStatus } from '~/types/shipper';

interface DeliveryCardProps {
  delivery: Delivery;
  onStatusUpdate: (id: string, status: DeliveryStatus) => void;
  onSelect: (delivery: Delivery) => void;
}

function DeliveryCard({ delivery, onStatusUpdate, onSelect }: DeliveryCardProps) {
  const statusColors = {
    [DeliveryStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [DeliveryStatus.ACCEPTED]: 'bg-blue-100 text-blue-800',
    [DeliveryStatus.IN_TRANSIT]: 'bg-purple-100 text-purple-800',
    [DeliveryStatus.DELIVERED]: 'bg-green-100 text-green-800',
    [DeliveryStatus.FAILED]: 'bg-red-100 text-red-800',
  };

  return (
    <div className='p-4 mb-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow'>
      <div className='flex justify-between items-start mb-3'>
        <div>
          <h3 className='font-semibold text-lg'>{delivery.customerName}</h3>
          <p className='text-gray-600 text-sm'>{delivery.address}</p>
          <p className='text-gray-600 text-sm'>{delivery.customerPhone}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm ${statusColors[delivery.status]}`}>
          {delivery.status}
        </span>
      </div>

      <div className='flex justify-between items-center mt-4'>
        <div className='text-sm'>
          <span className='text-gray-500'>Tracking #:</span>
          <span className='ml-1 font-medium'>{delivery.trackingNumber}</span>
        </div>
        <div className='space-x-2'>
          <button
            onClick={() => onSelect(delivery)}
            className='px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md'
          >
            Chi tiết
          </button>
          {delivery.status === DeliveryStatus.PENDING && (
            <button
              onClick={() => onStatusUpdate(delivery.id, DeliveryStatus.ACCEPTED)}
              className='px-4 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-md'
            >
              Nhận đơn
            </button>
          )}
          {delivery.status === DeliveryStatus.ACCEPTED && (
            <button
              onClick={() => onStatusUpdate(delivery.id, DeliveryStatus.IN_TRANSIT)}
              className='px-4 py-2 text-sm bg-purple-600 text-white hover:bg-purple-700 rounded-md'
            >
              Bắt đầu giao
            </button>
          )}
          {delivery.status === DeliveryStatus.IN_TRANSIT && (
            <button
              onClick={() => onStatusUpdate(delivery.id, DeliveryStatus.DELIVERED)}
              className='px-4 py-2 text-sm bg-green-600 text-white hover:bg-green-700 rounded-md'
            >
              Hoàn thành
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface DeliveryListProps {
  onSelectDelivery: (delivery: Delivery) => void;
}

export default function DeliveryList({ onSelectDelivery }: DeliveryListProps) {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDeliveries();
  }, []);

  const loadDeliveries = async () => {
    try {
      setLoading(true);
      const data = await getDeliveries();
      setDeliveries(data);
      setError(null);
    } catch (err) {
      setError('Không thể tải danh sách đơn hàng');
      console.error('Error loading deliveries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: DeliveryStatus) => {
    try {
      await updateDeliveryStatus(id, status);
      // Tải lại danh sách đơn hàng sau khi cập nhật trạng thái
      await loadDeliveries();
    } catch (err) {
      console.error('Error updating delivery status:', err);
      // Hiển thị thông báo lỗi
    }
  };

  if (loading) {
    return (
      <div className='p-8 text-center'>
        <p className='text-gray-600'>Đang tải danh sách đơn hàng...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='p-8 text-center'>
        <p className='text-red-600'>{error}</p>
        <button
          onClick={loadDeliveries}
          className='mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700'
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-8'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-2xl font-bold'>Danh sách đơn hàng cần giao</h1>
        <button
          onClick={loadDeliveries}
          className='px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md'
        >
          Làm mới
        </button>
      </div>

      <div className='grid grid-cols-1 gap-4'>
        {deliveries.length === 0 ? (
          <div className='text-center py-8'>
            <p className='text-gray-600'>Chưa có đơn hàng nào cần giao</p>
          </div>
        ) : (
          deliveries.map((delivery) => (
            <DeliveryCard
              key={delivery.id}
              delivery={delivery}
              onStatusUpdate={handleStatusUpdate}
              onSelect={onSelectDelivery}
            />
          ))
        )}
      </div>
    </div>
  );
}
