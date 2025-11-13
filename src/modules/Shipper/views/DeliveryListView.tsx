import { useEffect, useState, useCallback } from 'react';
import { mockDeliveries } from '../api/mockData';
import DeliveryDetailModal from '../components/DeliveryDetailModal';
import { Delivery, DeliveryStatus } from '~/types/shipper';
import { getDeliveries } from '../api/shipper.api';

export default function DeliveryListView() {
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [orderToShipmentMap, setOrderToShipmentMap] = useState<Record<string, string>>({});
  const [activeStatus, setActiveStatus] = useState<DeliveryStatus>(DeliveryStatus.PENDING);

  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    [DeliveryStatus.PENDING]: 'Chờ lấy hàng',
    [DeliveryStatus.IN_TRANSIT]: 'Đang giao',
    [DeliveryStatus.DELIVERED]: 'Đã giao',
    [DeliveryStatus.FAILED]: 'Thất bại',
  };

  const normalizeStatus = (s: string) => {
    const lower = String(s).toLowerCase();
    // Ánh xạ giá trị trạng thái từ API tới DeliveryStatus enum
    // API trả về: "Delivered", "Shipped", "Processing", "Pending", "Cancelled", "Confirmed"
    if (lower === 'delivered') return DeliveryStatus.DELIVERED;
    if (lower === 'shipped') return DeliveryStatus.IN_TRANSIT;
    if (lower === 'processing' || lower === 'pending' || lower === 'confirmed')
      return DeliveryStatus.PENDING;
    if (lower === 'cancelled' || lower.includes('fail')) return DeliveryStatus.FAILED;
    if (lower.includes('in_transit') || lower.includes('transit')) return DeliveryStatus.IN_TRANSIT;
    if (lower.includes('accept')) return DeliveryStatus.ACCEPTED;
    // Mặc định là Chờ lấy hàng cho trạng thái không xác định
    return DeliveryStatus.PENDING;
  };

  const loadDeliveries = useCallback(async (_status: DeliveryStatus) => {
    setLoading(true);
    setError(null);
    try {
      // Lấy tất cả đơn hàng giao từ API (trả về mảng trực tiếp)
      // Không truyền bộ lọc trạng thái - lọc ở frontend thay vào đó để UX tốt hơn
      const shipments = await getDeliveries();

      // Chuyển đổi định dạng phản hồi API thành loại Delivery của chúng tôi
      const map: Record<string, string> = {};
      const normalized: Delivery[] = shipments.map((it: any) => {
        // Trích xuất OrderID - đây là MongoDB _id của đơn hàng, được dùng để cập nhật trạng thái
        const orderId = it.OrderID || it.orderID || it.OrderId || it._id || it.id;
        const shipmentId = it.ShipmentID || it.shipmentID || it.ShipmentId;
        const trackingNumber = it.TrackingNumber || it.trackingNumber || shipmentId || orderId;
        const statusFromApi = it.Status || it.ShipmentStatus || it.status || it.OrderStatus || '';

        if (!orderId) {
          console.warn('⚠️ Delivery missing OrderID:', it);
        }

        // Giữ ánh xạ OrderID -> ShipmentID để mở modal chi tiết
        if (orderId && shipmentId) {
          map[String(orderId)] = String(shipmentId);
        }

        return {
          id: String(orderId), // Sử dụng OrderID làm ID chính cho cập nhật trạng thái
          trackingNumber,
          status: normalizeStatus(statusFromApi),
          address: it.ShippingAddress || it.address || '',
          customerName: it.CustomerName || it.customerName || '',
          customerPhone: it.CustomerPhone || it.customerPhone || '',
          codAmount: it.CODAmount || it.CodAmount || it.codAmount || it.TotalAmount || 0,
          items: (it.Items || []).map((x: any) => ({
            id: x.ProductID || x.id,
            name: x.ProductName || x.name,
            quantity: x.Quantity || x.quantity,
            price: x.Price || x.price,
          })),
        } as Delivery;
      });

      setDeliveries(normalized);
      setOrderToShipmentMap(map);
    } catch (err: any) {
      console.error('Failed loading deliveries from API', err);
      // Sử dụng dữ liệu mock làm fallback khi API gặp sự cố
      setError('Lỗi tải danh sách đơn hàng: ' + (err?.message || String(err)));
      setDeliveries(mockDeliveries);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Tải danh sách đơn hàng giao cho tab đang hoạt động
    loadDeliveries(activeStatus).catch((e) => console.warn('loadDeliveries error', e));
  }, [activeStatus, loadDeliveries]);

  // Làm mới dữ liệu khi cửa sổ được focus lại hoặc tab trở nên hiển thị
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('🔄 Tab visible, refreshing deliveries...');
        loadDeliveries(activeStatus).catch((e) => console.warn('Refresh on visibility error', e));
      }
    };

    const handleFocus = () => {
      console.log('🔄 Window focused, refreshing deliveries...');
      loadDeliveries(activeStatus).catch((e) => console.warn('Refresh on focus error', e));
    };

    // Sử dụng Page Visibility API để phát hiện tab tốt hơn
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [activeStatus, loadDeliveries]);

  // Làm mới dữ liệu định kỳ mỗi 15 giây để giữ dữ liệu đồng bộ với các cập nhật từ admin
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('🔄 Shipper: Periodic refresh of deliveries...');
      loadDeliveries(activeStatus).catch((e) => console.warn('Periodic refresh error', e));
    }, 15000); // Tải lại mỗi 15 giây (đồng bộ nhanh hơn với admin)

    return () => clearInterval(interval);
  }, [activeStatus, loadDeliveries]);

  const [searchTerm, setSearchTerm] = useState('');

  // Filter by customer name, order id or tracking/shipment id - search across ALL deliveries
  const searchedDeliveries = (() => {
    const q = String(searchTerm || '')
      .trim()
      .toLowerCase();
    if (!q) {
      // If no search term, show only current status
      return deliveries.filter((d: Delivery) => d.status === activeStatus);
    }
    // If search term exists, search across ALL deliveries regardless of status
    return deliveries.filter((d) => {
      const name = String(d.customerName || '').toLowerCase();
      const tracking = String(d.trackingNumber || '').toLowerCase();
      const id = String(d.id || '').toLowerCase();
      return name.includes(q) || tracking.includes(q) || id.includes(q);
    });
  })();

  const handleSelectDelivery = (id: string) => {
    // Ưu tiên ShipmentID cho API chi tiết nếu có, fallback sang OrderID
    const shipmentId = orderToShipmentMap[id];
    setSelectedDeliveryId(shipmentId || id);
  };

  const handleUpdateStatus = async (id: string, newStatus: DeliveryStatus) => {
    try {
      setError(null);
      const { updateOrderStatus, mapDeliveryToOrderStatusString } = await import(
        '../api/shipper.api'
      );

      // id là OrderID (được đặt trong loadDeliveries từ phản hồi API)
      const orderId = id;

      if (!orderId) {
        setError('Không tìm thấy ID đơn hàng. Vui lòng tải lại trang.');
        return;
      }

      // Ánh xạ DeliveryStatus enum sang chuỗi trạng thái backend
      const orderStatus = mapDeliveryToOrderStatusString(newStatus);

      console.log(`📤 Updating order ${orderId} to status "${orderStatus}"`);

      // Gọi backend để cập nhật trạng thái đơn hàng
      // Sử dụng endpoint /api/shippers/deliveries/{orderId}/status
      const updated = await updateOrderStatus(orderId, orderStatus);

      console.log('✅ Backend response:', updated);

      // Xác minh rằng trạng thái đã được cập nhật
      if (!updated) {
        setError('Không nhận được phản hồi từ server. Vui lòng thử lại.');
        return;
      }

      // Cập nhật UI tối ưu hóa - cập nhật trạng thái đơn hàng giao trong danh sách
      setDeliveries((prev) => prev.map((d) => (d.id === id ? { ...d, status: newStatus } : d)));

      // Chuyển sang tab khớp với trạng thái mới
      setActiveStatus(newStatus);

      // Làm mới dữ liệu từ backend sau một khoảng thời gian ngắn để đảm bảo tính nhất quán
      setTimeout(() => {
        loadDeliveries(newStatus).catch((e) => console.warn('Refresh after update failed', e));
      }, 500);
    } catch (err: any) {
      const backendDetail =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || String(err);
      console.error('❌ Failed to update order status:', {
        error: err,
        response: err?.response?.data,
        orderId: id,
        status: newStatus,
      });
      setError('Không thể cập nhật trạng thái đơn hàng: ' + backendDetail);

      // Revert optimistic update on error
      setTimeout(() => {
        loadDeliveries(activeStatus).catch((e) => console.warn('Refresh after error failed', e));
      }, 1000);
    }
  };

  // Convenience wrappers (currently unused where inline handlers are used)
  // const handleMarkAsPickedUp = (id: string) => handleUpdateStatus(id, DeliveryStatus.IN_TRANSIT);
  // const handleMarkAsDelivered = (id: string) => handleUpdateStatus(id, DeliveryStatus.DELIVERED);
  // const handleMarkFailed = (id: string) => handleUpdateStatus(id, DeliveryStatus.FAILED);

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Header with refresh button */}
        <div className='flex justify-between items-center mb-6'>
          <h1 className='text-2xl font-bold text-gray-900'>Quản lý giao hàng</h1>
          <button
            onClick={() => loadDeliveries(activeStatus)}
            disabled={loading}
            className='px-4 py-2 text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2'
          >
            <svg
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
              />
            </svg>
            {loading ? 'Đang tải...' : 'Làm mới'}
          </button>
        </div>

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
        {error && (
          <div className='mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700'>Lỗi: {error}</div>
        )}
        {/* Search bar */}
        <div className='mb-6'>
          <label htmlFor='shipper-search' className='sr-only'>
            Tìm kiếm
          </label>
          <div className='relative max-w-md'>
            <input
              id='shipper-search'
              type='search'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Tìm theo tên khách hàng, mã đơn hàng hoặc mã vận đơn...'
              className='block w-full pl-10 pr-28 py-2 border border-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500'
            />
            <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'>🔍</div>
            <div className='absolute right-2 top-1/2 -translate-y-1/2 flex gap-2'>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className='px-3 py-1 text-sm bg-gray-100 rounded-md hover:bg-gray-200'
                  aria-label='Clear search'
                >
                  Xóa
                </button>
              )}
            </div>
          </div>
        </div>

        <div className='space-y-4'>
          {loading ? (
            <div className='text-center py-12'>
              <p className='text-gray-500'>Đang tải danh sách...</p>
            </div>
          ) : searchedDeliveries.length === 0 ? (
            <div className='text-center py-12'>
              <p className='text-gray-500'>Không có đơn hàng nào</p>
            </div>
          ) : (
            searchedDeliveries.map((delivery) => (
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
                      <button
                        onClick={() => handleUpdateStatus(delivery.id, DeliveryStatus.IN_TRANSIT)}
                        className='px-4 py-2 text-sm text-white bg-pink-600 hover:bg-pink-700 rounded-md'
                      >
                        Đã lấy hàng
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(delivery.id, DeliveryStatus.FAILED)}
                        className='px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md'
                      >
                        Thất bại
                      </button>
                    </>
                  )}

                  {delivery.status === DeliveryStatus.IN_TRANSIT && (
                    <>
                      <button
                        onClick={() => handleUpdateStatus(delivery.id, DeliveryStatus.DELIVERED)}
                        className='px-4 py-2 text-sm text-white bg-green-600 hover:bg-green-700 rounded-md'
                      >
                        Đã giao hàng
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(delivery.id, DeliveryStatus.FAILED)}
                        className='px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md'
                      >
                        Thất bại
                      </button>
                    </>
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
