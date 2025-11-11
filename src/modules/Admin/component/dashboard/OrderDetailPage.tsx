import { OrderResponse } from '~/modules/Admin/api/order.api';
import { useEffect, useState } from 'react';
import { getProductById } from '~/modules/Customer/api/products.api';
import '~/modules/Admin/css/OrderDetailPage.css'; // <-- thêm file CSS này
export default function OrderDetailPage({
  selectedOrder,
  onClose,
}: {
  selectedOrder: OrderResponse;
  onClose: () => void;
}) {
  const [productDetails, setProductDetails] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Chặn scroll nền khi popup mở
  useEffect(() => {
    document.body.classList.add('overflow-hidden');
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, []);

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!selectedOrder?.Items?.length) return;
      setLoading(true);
      try {
        const details = await Promise.all(
          selectedOrder.Items.map(async (item) => {
            const product = await getProductById(item.ProductID);
            return { ...product, Quantity: item.Quantity };
          }),
        );
        setProductDetails(details);
      } catch (error) {
        console.error('❌ Lỗi tải chi tiết sản phẩm:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [selectedOrder]);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Processing':
        return 'bg-blue-100 text-blue-800';
      case 'Shipped':
        return 'bg-pink-100 text-pink-800';
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      case 'Failed':
        return 'bg-black text-white';
      case 'Confirmed':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      {/* Overlay phủ toàn màn hình */}
      <div className='fixed inset-0 bg-black/50 z-50 flex items-center justify-center'>
        {/* Popup nội dung */}
        <div
          className='
            bg-white rounded-xl shadow-xl 
            w-[65%] max-w-5xl p-6 
            max-h-[90vh] overflow-y-auto 
            relative custom-scrollbar
          '
        >
          {/* Nút đóng */}
          <button
            onClick={onClose}
            className='absolute top-4 right-4 text-gray-500 hover:text-black text-lg'
          >
            ✕
          </button>

          {/* Tiêu đề */}
          <h2 className='text-xl font-semibold text-center mb-4'>Đơn hàng #{selectedOrder._id}</h2>

          {/* Thông tin cơ bản */}
          <div className='rounded-lg p-4 mb-5 text-sm grid grid-cols-2 gap-y-2'>
            <p>
              <strong>Ngày đặt:</strong>{' '}
              {selectedOrder.OrderDate
                ? new Date(selectedOrder.OrderDate).toLocaleDateString('vi-VN')
                : 'Chưa có'}
            </p>
            <p>
              <strong>Trạng thái:</strong>{' '}
              <span
                className={`px-3 py-1 rounded-md text-xs font-medium ${getStatusColor(
                  selectedOrder.Status,
                )}`}
              >
                {selectedOrder.Status || 'Pending'}
              </span>
            </p>

            <p>
              <strong>Thanh toán:</strong> {selectedOrder.PaymentMethod || 'Chưa có'}
            </p>
            <p className='col-span-2'>
              <strong>Địa chỉ giao hàng:</strong> {selectedOrder.ShippingAddress || 'Chưa có'}
            </p>
            <p>
              <strong>Khách hàng:</strong> {selectedOrder.UserID}
            </p>
          </div>

          {/* Danh sách sản phẩm */}
          <h3 className='font-semibold mb-3'>Danh sách sản phẩm</h3>
          {loading ? (
            <p className='italic text-gray-500 text-center'>Đang tải chi tiết sản phẩm...</p>
          ) : (
            <ul className='divide-y rounded-lg'>
              {productDetails.map((p, i) => (
                <li key={i} className='border-b last:border-none py-3'>
                  {/* Tên sản phẩm */}
                  <p className='font-medium text-sm leading-tight mb-1'>{p.ProductName}</p>

                  {/* Dòng chi tiết */}
                  <div className='flex justify-between items-center'>
                    <div className='flex items-center gap-3'>
                      <img
                        src={p.Image}
                        alt={p.ProductName}
                        className='w-12 h-12 rounded-lg object-cover border'
                      />
                      <div>
                        <p className='text-gray-500 text-xs'>
                          {p.Price.toLocaleString('vi-VN')}đ × {p.Quantity}
                        </p>
                      </div>
                    </div>

                    <span className='font-semibold text-sm'>
                      {(p.Price * p.Quantity).toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Tổng cộng */}
          <div className='border-t mt-5 pt-3 flex justify-between items-center'>
            <span className='font-semibold'>Tổng cộng</span>
            <span className='font-bold text-pink-600 text-lg'>
              {selectedOrder.TotalAmount?.toLocaleString('vi-VN')}đ
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
