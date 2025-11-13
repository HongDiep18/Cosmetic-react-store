import { useEffect, useState } from 'react';
import type { DeliveryDetailModalProps } from '~/types/shipper';
import { getDeliveryById } from '../api/shipper.api';

type ApiItem = {
  ProductID: string;
  ProductName: string;
  Quantity: number;
  Price: number;
};

type ApiShipment = {
  TrackingNumber: string;
  ShipmentStatus: string; // e.g. "ShipmentStatus.DELIVERED"
  OrderID: string;
  ShippingAddress: string;
  TotalAmount: number;
  OrderStatus: string;
  CustomerName: string;
  CustomerPhone: string;
  Items: ApiItem[];
  Notes?: string;
};

export default function DeliveryDetailModal({ _deliveryId, onClose }: DeliveryDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shipment, setShipment] = useState<ApiShipment | null>(null);

  useEffect(() => {
    if (!_deliveryId) return;
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // Use axios client to include authentication headers
        const raw: any = await getDeliveryById(_deliveryId);

        // Normalize various backend shapes to our ApiShipment shape so the UI can read
        // Debug: log raw data to see what we're getting
        console.log('🔍 Raw delivery data from API:', raw);

        const normalized: ApiShipment = {
          TrackingNumber:
            raw?.TrackingNumber ||
            raw?.trackingNumber ||
            raw?.ShipmentID ||
            raw?.shipmentId ||
            raw?.tracking ||
            raw?.tracking_no ||
            '',
          ShipmentStatus:
            raw?.ShipmentStatus || raw?.status || raw?.shipmentStatus || raw?.OrderStatus || '',
          OrderID:
            raw?.OrderID ||
            raw?.orderID ||
            raw?.orderId ||
            raw?.order_id ||
            raw?.id ||
            raw?._id ||
            '',
          ShippingAddress:
            raw?.ShippingAddress ||
            raw?.address ||
            raw?.shippingAddress ||
            raw?.deliveryAddress ||
            '',
          TotalAmount: raw?.TotalAmount || raw?.totalAmount || raw?.Total || raw?.amount || 0,
          OrderStatus: raw?.OrderStatus || raw?.orderStatus || raw?.status || '',
          CustomerName:
            raw?.CustomerName ||
            raw?.customerName ||
            raw?.customer?.fullName ||
            raw?.customer?.name ||
            raw?.account?.profile?.fullName ||
            raw?.profile?.fullName ||
            raw?.buyerName ||
            raw?.user?.profile?.fullName ||
            raw?.user?.fullName ||
            '',
          CustomerPhone:
            raw?.CustomerPhone ||
            raw?.customerPhone ||
            raw?.customer?.phone ||
            raw?.account?.profile?.phone ||
            raw?.profile?.phone ||
            raw?.phone ||
            raw?.user?.profile?.phone ||
            raw?.user?.phone ||
            '',
          Items: raw?.Items || raw?.items || raw?.products || [],
          Notes: raw?.Notes || raw?.notes || raw?.note || '',
        };

        // Debug: log normalized data
        console.log('✅ Normalized delivery data:', normalized);
        console.log('👤 CustomerName:', normalized.CustomerName);
        console.log('📞 CustomerPhone:', normalized.CustomerPhone);

        if (mounted) setShipment(normalized);
      } catch (err: any) {
        console.error('Failed to load shipment details:', err);
        const errorMessage =
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          'Không thể tải chi tiết đơn hàng';
        if (mounted) setError(errorMessage);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [_deliveryId]);

  const totalAmount =
    shipment?.TotalAmount ?? shipment?.Items?.reduce((s, it) => s + it.Price * it.Quantity, 0) ?? 0;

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

        {loading ? (
          <div className='py-12 text-center'>Đang tải...</div>
        ) : error ? (
          <div className='py-6 text-center text-red-600'>Lỗi: {error}</div>
        ) : !shipment ? (
          <div className='py-6 text-center text-gray-600'>Không tìm thấy đơn hàng</div>
        ) : (
          <div className='space-y-6'>
            <section className='space-y-2'>
              <h3 className='font-semibold'>Thông tin khách hàng</h3>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <p className='text-sm text-gray-500'>Tên khách hàng</p>
                  <p>{shipment.CustomerName || 'N/A'}</p>
                </div>
                <div>
                  <p className='text-sm text-gray-500'>Số điện thoại</p>
                  <p>{shipment.CustomerPhone || 'N/A'}</p>
                </div>
              </div>
            </section>

            <section className='space-y-2'>
              <h3 className='font-semibold'>Địa chỉ giao hàng</h3>
              <p>{shipment.ShippingAddress}</p>
            </section>

            <section className='space-y-2'>
              <h3 className='font-semibold'>Sản phẩm</h3>
              {shipment.Items && shipment.Items.length > 0 ? (
                <>
                  <div className='border rounded-lg divide-y'>
                    {shipment.Items.map((item) => (
                      <div key={item.ProductID} className='p-3 flex justify-between items-center'>
                        <div>
                          <p>{item.ProductName || 'Unknown Product'}</p>
                          <p className='text-sm text-gray-500'>x{item.Quantity || 0}</p>
                        </div>
                        <div className='text-right'>
                          <p className='font-medium'>
                            {(item.Price || 0).toLocaleString('vi-VN')}₫
                          </p>
                          <p className='text-sm text-gray-500'>
                            {((item.Price || 0) * (item.Quantity || 0)).toLocaleString('vi-VN')}₫
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className='text-right font-medium text-lg'>
                    Tổng cộng: {totalAmount.toLocaleString('vi-VN')}₫
                  </div>
                </>
              ) : (
                <p className='text-gray-500 text-sm'>Chưa có sản phẩm</p>
              )}
            </section>

            <section className='grid grid-cols-2 gap-4'>
              <div>
                <p className='text-sm text-gray-500'>Mã vận đơn</p>
                <p className='font-medium'>{shipment.TrackingNumber}</p>
              </div>

              {/* xử lý status */}
              {/* <div>
                <p className='text-sm text-gray-500'>Trạng thái</p>
                <p className='font-medium'>{shipment.ShipmentStatus}</p>
              </div> */}
            </section>

            {shipment.Notes && (
              <section>
                <h3 className='font-semibold mb-2'>Ghi chú</h3>
                <p className='text-gray-600'>{shipment.Notes}</p>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
