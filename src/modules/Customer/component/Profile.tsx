import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrdersHydrated } from '~/modules/Customer/api/orders.api';
import type { Order, CartItem } from '~/types/product';
import { useAuth } from '~/modules/Auth/hooks/useAuth';

export default function ProfilePage() {
  const searchParams = new URLSearchParams(window.location.search);
  const defaultTab = searchParams.get('tab') || 'profile';
  const showSuccess = searchParams.get('success') === 'true';

  const [activeTab, setActiveTab] = useState(defaultTab);
  const { user } = useAuth();
  const [userData, setUserData] = useState({
    fullName: user?.profile?.fullName || '',
    email: user?.email || '',
    phone: user?.profile?.phone || '',
    address: user?.profile?.address || '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 5;

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  // Sync with authenticated user info
  useEffect(() => {
    setUserData({
      fullName: user?.profile?.fullName || '',
      email: user?.email || '',
      phone: user?.profile?.phone || '',
      address: user?.profile?.address || '',
    });
  }, [user]);

  // Fetch my orders when switching to orders tab
  useEffect(() => {
    const fetchOrders = async () => {
      if (activeTab !== 'orders') return;
      try {
        setOrdersLoading(true);
        setOrdersError(null);
        setCurrentPage(1);
        console.log('🔄 Fetching orders...');
        const list = await getMyOrdersHydrated();
        console.log('✅ Orders received:', list);
        console.log('📦 Orders count:', Array.isArray(list) ? list.length : 0);
        setOrders(Array.isArray(list) ? list : []);
      } catch (e: any) {
        console.error('❌ Error fetching orders:', e);
        setOrders([]);
        setOrdersError(e?.response?.data?.detail || e?.message || 'Không thể tải đơn hàng');
      } finally {
        setOrdersLoading(false);
      }
    };
    fetchOrders();
  }, [activeTab]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    console.log('Saving user data:', userData);
    setIsEditing(false);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      pending: { label: 'Đã đặt', className: 'bg-yellow-100 text-yellow-800' },
      confirmed: { label: 'Đã xác nhận', className: 'bg-purple-100 text-purple-800' },
      processing: { label: 'Đang xử lý', className: 'bg-blue-100 text-blue-800' },
      shipped: { label: 'Đã giao cho vận chuyển', className: 'bg-pink-100 text-pink-800' },
      delivered: { label: 'Đã giao', className: 'bg-green-100 text-green-800' },
      cancelled: { label: 'Đã hủy', className: 'bg-red-100 text-red-800' },
    };
    const statusLower = status.toLowerCase();
    const config = statusConfig[statusLower] || {
      label: 'Đã đặt',
      className: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`inline-block text-xs px-2 py-0.5 rounded ${config.className}`}>
        {config.label}
      </span>
    );
  };

  // Delivery status helper removed (unused)

  return (
    <div className='min-h-screen py-8 bg-gray-50'>
      <div className='container mx-auto px-4'>
        <div className='max-w-5xl mx-auto'>
          <div className='mb-8'>
            <div className='flex items-center gap-4 mb-4'>
              <div className='h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center text-xl font-semibold'>
                {(userData.fullName || 'U').charAt(0)}
              </div>
              <div>
                <h1 className='text-3xl font-bold'>{userData.fullName}</h1>
                <p className='text-gray-600'>{userData.email}</p>
              </div>
            </div>
          </div>

          {showSuccess && (
            <div className='mb-6 p-4 border border-green-600 bg-green-50 text-green-700 text-sm rounded'>
              Đặt hàng thành công! Đơn hàng của bạn đang được xử lý.
            </div>
          )}

          <div className='mb-6 flex gap-2'>
            <button
              onClick={() => setActiveTab('profile')}
              className={`h-9 px-3 rounded-md border ${
                activeTab === 'profile' ? 'bg-gray-900 text-white' : 'bg-white'
              }`}
            >
              Thông tin cá nhân
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`h-9 px-3 rounded-md border ${
                activeTab === 'orders' ? 'bg-gray-900 text-white' : 'bg-white'
              }`}
            >
              Đơn hàng của tôi
            </button>
          </div>

          {activeTab === 'profile' && (
            <div className='border rounded-lg bg-white'>
              <div className='px-6 pt-6 flex items-center justify-between'>
                <div className='font-semibold'>Thông tin cá nhân</div>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className='h-9 px-3 rounded-md border bg-white'
                  >
                    Chỉnh sửa
                  </button>
                ) : (
                  <div className='flex gap-2'>
                    <button
                      onClick={() => setIsEditing(false)}
                      className='h-9 px-3 rounded-md border bg-white'
                    >
                      Hủy
                    </button>
                    <button
                      onClick={handleSave}
                      className='h-9 px-3 rounded-md bg-gray-900 text-white'
                    >
                      Lưu
                    </button>
                  </div>
                )}
              </div>
              <div className='p-6 space-y-6'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <label htmlFor='fullName' className='text-sm'>
                      Họ và tên
                    </label>
                    <input
                      id='fullName'
                      name='fullName'
                      className='w-full h-9 px-3 border rounded-md'
                      value={userData.fullName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className='space-y-2'>
                    <label htmlFor='phone' className='text-sm'>
                      Số điện thoại
                    </label>
                    <input
                      id='phone'
                      name='phone'
                      className='w-full h-9 px-3 border rounded-md'
                      value={userData.phone}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className='space-y-2'>
                  <label htmlFor='email' className='text-sm'>
                    Email
                  </label>
                  <input
                    id='email'
                    name='email'
                    type='email'
                    className='w-full h-9 px-3 border rounded-md'
                    value={userData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>

                <div className='space-y-2'>
                  <label htmlFor='address' className='text-sm'>
                    Địa chỉ
                  </label>
                  <input
                    id='address'
                    name='address'
                    className='w-full h-9 px-3 border rounded-md'
                    value={userData.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className='space-y-4'>
              {ordersLoading && (
                <div className='border rounded-lg bg-white p-6 text-center text-gray-600'>
                  Đang tải đơn hàng...
                </div>
              )}
              {!ordersLoading && ordersError && (
                <div className='border rounded-lg bg-white p-6 text-center text-red-600 text-sm'>
                  {ordersError}
                </div>
              )}
              {!ordersLoading && !ordersError && orders.length > 0 ? (
                <>
                  {orders
                    .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                    .map((order) => (
                      <Link
                        to={`/orders/${
                          (order as any).OrderID || (order as any)._id || (order as any).id
                        }`}
                        key={(order as any).OrderID || (order as any)._id || (order as any).id}
                        className='block border rounded-lg bg-white hover:shadow-md transition'
                      >
                        <div className='p-6'>
                          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                            <div>
                              <div className='text-lg font-semibold'>
                                Đơn hàng #
                                {(order as any).OrderID || (order as any)._id || (order as any).id}
                              </div>
                              <p className='text-sm text-gray-600'>
                                Đặt ngày:{' '}
                                {new Date(
                                  (order as any).OrderDate || (order as any).CreatedAt,
                                ).toLocaleDateString('vi-VN')}
                              </p>
                            </div>
                            <div className='flex flex-col sm:items-end gap-2'>
                              {getStatusBadge(String((order as any).Status || '').toLowerCase())}
                            </div>
                          </div>
                        </div>
                        <div className='px-6 pb-6 space-y-4'>
                          <div className='space-y-3'>
                            {order.Items.map((item: CartItem) => (
                              <div key={item.Product.ProductID} className='flex gap-3'>
                                <div className='w-16 h-16 rounded-md overflow-hidden bg-gray-100'>
                                  <img
                                    src={item.Product.Image || ''}
                                    alt={item.Product.ProductName}
                                    className='w-full h-full object-cover'
                                    loading='lazy'
                                  />
                                </div>
                                <div className='flex-1 min-w-0'>
                                  <p className='font-medium text-sm line-clamp-2'>
                                    {item.Product.ProductName}
                                  </p>
                                  <p className='text-sm text-gray-600'>Số lượng: {item.Quantity}</p>
                                </div>
                                <div className='text-right flex-shrink-0'>
                                  <p className='font-medium text-sm'>
                                    {(
                                      ((item.Product?.Price ?? 0) as number) * item.Quantity
                                    ).toLocaleString('vi-VN')}
                                    ₫
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className='h-px bg-gray-200' />

                          <div className='space-y-2'>
                            <div className='flex justify-between font-semibold'>
                              <span>Tổng cộng</span>
                              <span className='text-pink-700'>
                                {Number((order as any).TotalAmount || 0).toLocaleString('vi-VN')}₫
                              </span>
                            </div>
                          </div>

                          <div className='bg-gray-50 rounded-lg p-4 space-y-2 text-sm'>
                            <p className='font-medium'>Địa chỉ giao hàng</p>
                            <p className='text-gray-600'>{(order as any).ShippingAddress}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                </>
              ) : (
                <div className='border rounded-lg bg-white'>
                  <div className='py-12 text-center px-6'>
                    <p className='text-gray-600 mb-4'>Bạn chưa có đơn hàng nào</p>
                    <a
                      href='/products'
                      className='inline-block h-9 px-4 rounded-md border bg-white'
                    >
                      Bắt đầu mua sắm
                    </a>
                  </div>
                </div>
              )}

              {/* Pagination */}
              {!ordersLoading && !ordersError && orders.length > pageSize && (
                <div className='mt-2 flex justify-center gap-2'>
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className='px-3 h-9 border rounded-md bg-white disabled:opacity-50'
                  >
                    Trước
                  </button>
                  {Array.from({ length: Math.ceil(orders.length / pageSize) }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 h-9 border rounded-md ${
                          currentPage === page ? 'bg-gray-900 text-white' : 'bg-white'
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(Math.ceil(orders.length / pageSize), p + 1))
                    }
                    disabled={currentPage === Math.ceil(orders.length / pageSize)}
                    className='px-3 h-9 border rounded-md bg-white disabled:opacity-50'
                  >
                    Sau
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
