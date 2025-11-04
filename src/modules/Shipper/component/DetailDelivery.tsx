import { useState } from 'react';
import { DeliveryDetailModalProps } from '~/types/shipper';
import { mockDeliveryDetail } from '../api/mockData';

export function DeliveryDetailModal({ _deliveryId, onClose }: DeliveryDetailModalProps) {
  // In a real app, we would fetch the delivery details using the ID
  const delivery = mockDeliveryDetail;
  const [isProductsOpen, setIsProductsOpen] = useState(false);

  const handleCallCustomer = () => {
    window.open(`tel:${delivery.customerPhone}`);
  };

  const handleOpenMaps = () => {
    const encodedAddress = encodeURIComponent(delivery.address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`);
  };

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
      <div className='bg-white rounded-lg w-full max-w-lg mx-4'>
        {/* Header */}
        <div className='p-4 border-b border-gray-200 flex justify-between items-center'>
          <h2 className='text-lg font-semibold'>Chi tiết đơn hàng</h2>
          <button onClick={onClose} className='text-gray-500 hover:text-gray-700' aria-label='Đóng'>
            ✕
          </button>
        </div>

        {/* Content */}
        <div className='p-4 space-y-4'>
          {/* Order Info */}
          <div>
            <p className='text-sm text-gray-500'>Mã đơn hàng</p>
            <p className='font-medium'>#{delivery.trackingNumber}</p>
          </div>

          {/* Customer Info */}
          <div>
            <p className='text-sm text-gray-500'>Thông tin khách hàng</p>
            <p className='font-medium'>{delivery.customerName}</p>
            <div className='mt-2 flex gap-2'>
              <button
                onClick={handleCallCustomer}
                className='px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 flex items-center gap-1'
              >
                📞 Gọi điện
              </button>
              <button
                onClick={handleOpenMaps}
                className='px-3 py-1.5 text-sm border border-gray-200 rounded hover:bg-gray-50 flex items-center gap-1'
              >
                � Chỉ đường
              </button>
            </div>
          </div>

          {/* Address */}
          <div>
            <p className='text-sm text-gray-500'>Địa chỉ giao hàng</p>
            <p className='font-medium'>{delivery.address}</p>
          </div>

          {/* Items */}
          <div>
            <div className='border border-gray-200 rounded-lg overflow-hidden'>
              <button
                onClick={() => setIsProductsOpen(!isProductsOpen)}
                className='w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition'
              >
                <div className='flex items-center gap-2'>
                  <span className='text-pink-600'>📦</span>
                  <h3 className='font-bold text-gray-900'>Sản phẩm ({delivery.items.length})</h3>
                </div>
                <span className={`transition-transform ${isProductsOpen ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>

              {isProductsOpen && (
                <div className='space-y-2 bg-white p-3 border-t border-gray-200'>
                  {delivery.items.map((item, index) => (
                    <div
                      key={index}
                      className='flex justify-between items-start text-sm border-b border-gray-200 pb-2 last:border-0 last:pb-0'
                    >
                      <div className='flex-1'>
                        <p className='font-medium text-gray-900'>{item.name}</p>
                        <p className='text-xs text-gray-600'>Số lượng: {item.quantity}</p>
                      </div>
                      <p className='font-semibold text-gray-900'>
                        {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* COD Amount */}
          {delivery.codAmount > 0 && (
            <div className='border-t border-gray-200 pt-4'>
              <p className='text-sm text-gray-500'>Số tiền cần thu (COD)</p>
              <p className='text-lg font-semibold text-red-600'>
                {delivery.codAmount.toLocaleString('vi-VN')}đ
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className='p-4 border-t border-gray-200 flex justify-end gap-2'>
          <button
            onClick={onClose}
            className='px-4 py-2 text-sm border border-gray-200 rounded hover:bg-gray-50'
          >
            Đóng
          </button>
          <button className='px-4 py-2 text-sm bg-pink-600 text-white rounded hover:bg-pink-700'>
            Nhận đơn
          </button>
        </div>
      </div>
    </div>
  );
}
