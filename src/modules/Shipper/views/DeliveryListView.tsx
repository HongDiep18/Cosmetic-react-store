import { useEffect, useState } from 'react';
import { mockDeliveries } from '../api/mockData';
import DeliveryDetailModal from '../components/DeliveryDetailModal';
import { Delivery, DeliveryStatus } from '~/types/shipper';
import { getDeliveries } from '../api/shipper.api';

export default function DeliveryListView() {
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<DeliveryStatus>(DeliveryStatus.PENDING);

  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  // Keep a separate map from shipment id -> OrderID to avoid typing Delivery with orderId
  const [idToOrderId, setIdToOrderId] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusLabels = {
    [DeliveryStatus.PENDING]: 'Chờ lấy hàng',
    [DeliveryStatus.IN_TRANSIT]: 'Đang giao',
    [DeliveryStatus.DELIVERED]: 'Đã giao',
    [DeliveryStatus.FAILED]: 'Thất bại',
  };

  useEffect(() => {
    // load deliveries for the active tab
    loadDeliveries(activeStatus).catch((e) => console.warn('loadDeliveries error', e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStatus]);

  const normalizeStatus = (s: string) => {
    const lower = String(s).toLowerCase();
    // Map API status values to DeliveryStatus enum
    // API returns: "Delivered", "Shipped", "Processing", "Pending", "Cancelled"
    if (lower === 'delivered') return DeliveryStatus.DELIVERED;
    if (lower === 'shipped') return DeliveryStatus.IN_TRANSIT;
    if (lower === 'processing' || lower === 'pending') return DeliveryStatus.PENDING;
    if (lower === 'cancelled' || lower.includes('fail')) return DeliveryStatus.FAILED;
    if (lower.includes('in_transit') || lower.includes('transit')) return DeliveryStatus.IN_TRANSIT;
    if (lower.includes('accept')) return DeliveryStatus.ACCEPTED;
    // Default to pending for unknown statuses
    return DeliveryStatus.PENDING;
  };

  async function loadDeliveries(_status: DeliveryStatus) {
    setLoading(true);
    setError(null);
    try {
      // Get all deliveries from API (returns array directly)
      const shipments = await getDeliveries();

      // Convert API response format to our Delivery type
      const orderMap: Record<string, string> = {};
      const normalized: Delivery[] = shipments.map((it: any) => {
        // API response format:
        // {
        //   "ShipmentID": "6900b1a0c12e61a29c18dd01",
        //   "TrackingNumber": "GHTK_10019",
        //   "CustomerName": "Nguyễn Văn An",
        //   "ShippingAddress": "123 Đường Nguyễn Huệ, Quận 1, TP. HCM",
        //   "CODAmount": 0.0,
        //   "Status": "Delivered"
        // }
        // Use ShipmentID as primary ID for API calls, fallback to TrackingNumber
        const shipmentId = it.ShipmentID || it.TrackingNumber || it.OrderID || it.id;
        const trackingNumber = it.TrackingNumber || it.trackingNumber || shipmentId;
        const statusFromApi = it.Status || it.ShipmentStatus || it.status || it.OrderStatus || '';

        // Record mapping for later order status updates
        if (shipmentId && it.OrderID) {
          orderMap[String(shipmentId)] = String(it.OrderID);
        }

        return {
          id: String(shipmentId), // Use ShipmentID for API calls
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

      setIdToOrderId(orderMap);
      setDeliveries(normalized);
    } catch (err: any) {
      console.error('Failed loading deliveries from API', err);
      // Use mock data as fallback when API fails
      setError('Lỗi tải danh sách đơn hàng: ' + (err?.message || String(err)));
      setDeliveries(mockDeliveries);
    } finally {
      setLoading(false);
    }
  }

  const filteredDeliveries = deliveries.filter((d: Delivery) => d.status === activeStatus);

  const handleSelectDelivery = (id: string) => {
    setSelectedDeliveryId(id);
  };

  const handleUpdateStatus = async (id: string, newStatus: DeliveryStatus) => {
    try {
      setError(null);
      const { getDeliveryById, updateOrderStatus, mapDeliveryToOrderStatusString } = await import(
        '../api/shipper.api'
      );

      // Prefer using cached OrderID from map; fallback to detail API
      let orderId: string | undefined = idToOrderId[id];
      if (!orderId) {
        const detail: any = await getDeliveryById(id);
        orderId = detail?.OrderID;
        if (orderId) {
          setIdToOrderId((prev) => ({ ...prev, [id]: orderId as string }));
        }
      }
      if (orderId) {
        const orderStatus = mapDeliveryToOrderStatusString(newStatus);
        // Ensure order update succeeds before UI transition
        const updated = await updateOrderStatus(orderId, orderStatus);
        const updatedStatus = String(updated?.Status || '').toLowerCase();
        const expected = String(orderStatus).toLowerCase();
        if (!updated || updatedStatus !== expected) {
          console.warn('Order status update mismatch', { updated });
          setError('Cập nhật đơn hàng không khớp trạng thái mong đợi. Vui lòng thử lại.');
          return;
        }
      } else {
        console.warn('Could not update order status: missing OrderID for shipment', id);
        setError('Không tìm thấy OrderID để cập nhật trạng thái đơn hàng.');
        return;
      }

      // Optimistic UI update
      setDeliveries((prev) => prev.map((d) => (d.id === id ? { ...d, status: newStatus } : d)));

      // Switch to the tab matching the new status for better UX
      setActiveStatus(newStatus);

      // Refresh data from backend
      await loadDeliveries(newStatus);
    } catch (err: any) {
      const backendDetail = err?.response?.data?.detail || err?.message || String(err);
      console.error('Failed to update order status', backendDetail);
      setError('Không thể cập nhật trạng thái đơn hàng: ' + backendDetail);
    }
  };

  // Convenience wrappers (currently unused where inline handlers are used)
  // const handleMarkAsPickedUp = (id: string) => handleUpdateStatus(id, DeliveryStatus.IN_TRANSIT);
  // const handleMarkAsDelivered = (id: string) => handleUpdateStatus(id, DeliveryStatus.DELIVERED);
  // const handleMarkFailed = (id: string) => handleUpdateStatus(id, DeliveryStatus.FAILED);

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
        {error && (
          <div className='mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700'>Lỗi: {error}</div>
        )}
        <div className='space-y-4'>
          {loading ? (
            <div className='text-center py-12'>
              <p className='text-gray-500'>Đang tải danh sách...</p>
            </div>
          ) : filteredDeliveries.length === 0 ? (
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
