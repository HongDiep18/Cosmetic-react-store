import { mockDeliveryDetail } from '../api/mockData';
import type { DeliveryDetailModalProps, Delivery } from '~/types/shipper';

export default function DeliveryDetailModal({ onClose }: DeliveryDetailModalProps) {
  const delivery: Delivery = mockDeliveryDetail as Delivery; // cast to Delivery so optional fields like notes are allowed

  const totalAmount = delivery.items.reduce((sum, it) => sum + it.price * it.quantity, 0);

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center'>
      <div className='bg-white p-6 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
        <div className='flex justify-between items-start mb-4'>
          <h2 className='text-xl font-bold'>Chi tiết đơn hàng</h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-gray-100 rounded-full'
            aria-label='Đóng'
          >
            ✕
          </button>
        </div>

        <div className='space-y-6'>
          {/* Thông tin khách hàng */}
          <section className='space-y-2'>
            <h3 className='font-semibold'>Thông tin khách hàng</h3>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <p className='text-sm text-gray-500'>Tên khách hàng</p>
                <p>{delivery.customerName}</p>
              </div>
              <div>
                <p className='text-sm text-gray-500'>Số điện thoại</p>
                <p>{delivery.customerPhone}</p>
              </div>
            </div>
          </section>

          <section className='grid grid-cols-2 gap-4'>
            <div>
              <p className='text-sm text-gray-500'>Mã vận đơn</p>
              <p className='font-medium'>{delivery.trackingNumber}</p>
            </div>
          </section>

          {/* Địa chỉ giao hàng */}
          <section className='space-y-2'>
            <h3 className='font-semibold'>Địa chỉ giao hàng</h3>
            <p>{delivery.address}</p>
          </section>

          {/* Danh sách sản phẩm */}
          <section className='space-y-2'>
            <h3 className='font-semibold'>Sản phẩm</h3>
            <div className='border rounded-lg divide-y'>
              {delivery.items.map((item) => (
                <div key={item.id} className='p-3 flex justify-between items-center'>
                  <div>
                    <p>{item.name}</p>
                    <p className='text-sm text-gray-500'>x{item.quantity}</p>
                  </div>
                  <div className='text-right'>
                    <p className='font-medium'>{item.price.toLocaleString('vi-VN')}₫</p>
                    <p className='text-sm text-gray-500'>
                      {(item.price * item.quantity).toLocaleString('vi-VN')}₫
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className='text-right font-medium text-lg'>
              Tổng cộng: {totalAmount.toLocaleString('vi-VN')}₫
            </div>
          </section>

          {/* Thông tin vận chuyển */}

          {/* Ghi chú */}
          {delivery.notes && (
            <section>
              <h3 className='font-semibold mb-2'>Ghi chú</h3>
              <p className='text-gray-600'>{delivery.notes}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
