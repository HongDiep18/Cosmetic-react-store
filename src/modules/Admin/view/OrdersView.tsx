import { useEffect, useState, useCallback } from 'react';

import Input from '../shared/Input';
import Button from '../shared/Button';
import Table from '../shared/Table';

// import { adminOrders } from '~/data/mockData';
// import type { AdminOrder } from '~/types/admin';
import {
  apiGetOrderList,
  OrderResponse,
  apiUpdateOrderStatus,
} from '~/modules/Admin/api/order.api';
import OrderDetailPage from '~/modules/Admin/component/dashboard/OrderDetailPage';
import { useOrderUpdates } from '~/modules/Admin/hooks/useOrderUpdates';

export default function OrdersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Fetch orders from API
  const fetchOrders = useCallback(async () => {
    try {
      const data = await apiGetOrderList();
      const formattedOrders = data.map((order: OrderResponse) => {
        const countItem = order.Items?.reduce((sum, item) => sum + (item.Quantity || 0), 0) || 0;

        return {
          ...order,
          CountItem: countItem,
        };
      });
      setOrders(formattedOrders);
    } catch (err: any) {
      console.error('Lỗi tải đơn hàng:', err);
      setError('Không thể tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load orders on initial mount
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Subscribe to order status updates from shipper and auto-refetch
  useOrderUpdates(async () => {
    console.log('📡 Order update received, refetching orders...');
    await fetchOrders();
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  // Periodic refetch every 15 seconds to keep data in sync with shipper updates
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('🔄 Admin: Periodic refetch orders...');
      fetchOrders().catch((e) => console.warn('Periodic refetch error:', e));
    }, 15000); // Refetch every 15 seconds

    return () => clearInterval(interval);
  }, [fetchOrders]);

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.Status === 'Pending').length,
    confirmed: orders.filter((o) => o.Status === 'Confirmed').length,
    processing: orders.filter((o) => o.Status === 'Processing').length,
    shipped: orders.filter((o) => o.Status === 'Shipped').length,
    delivered: orders.filter((o) => o.Status === 'Delivered').length,
    cancelled: orders.filter((o) => o.Status === 'Cancelled').length,
    totalRevenue: orders.reduce((sum, o) => sum + (o.TotalAmount || 0), 0),
  };

  // Trước filteredOrders
  const sortedOrders = [...orders].sort((a, b) => {
    if (sortBy === 'amount-asc') {
      return (a.TotalAmount || 0) - (b.TotalAmount || 0); // tăng dần
    } else if (sortBy === 'amount-desc') {
      return (b.TotalAmount || 0) - (a.TotalAmount || 0); // giảm dần
    } else {
      return 0; // 'none' => giữ nguyên thứ tự
    }
  });

  // Sau đó lọc - tìm kiếm trên tất cả các cột, không phân biệt hoa thường
  const filteredOrders = sortedOrders.filter((order) => {
    const searchLower = searchTerm.toLowerCase();

    // Nếu không có từ khóa tìm kiếm, hiển thị tất cả (nếu match status filter)
    if (!searchLower) {
      const matchesStatus = statusFilter === 'all' || order.Status === statusFilter;
      return matchesStatus;
    }

    // Tìm kiếm trên tất cả các cột trong bảng
    const matchesSearch =
      // Mã đơn hàng
      String(order._id || '')
        .toLowerCase()
        .includes(searchLower) ||
      String(order.OrderID || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Khách hàng (UserID)
      String(order.UserID || '')
        .toLowerCase()
        .includes(searchLower) ||
      String(order.UserName || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Ngày đặt
      String(order.OrderDate || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Tổng tiền
      String(order.TotalAmount || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Số sản phẩm
      String(order.CountItem || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Trạng thái đơn
      String(order.Status || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Thanh toán
      String(order.PaymentMethod || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Địa chỉ giao hàng
      String(order.ShippingAddress || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Ngày tạo
      String(order.CreatedAt || '')
        .toLowerCase()
        .includes(searchLower) ||
      // Ngày cập nhật
      String(order.UpdatedAt || '')
        .toLowerCase()
        .includes(searchLower);

    const matchesStatus = statusFilter === 'all' || order.Status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paginateData = <T,>(data: T[]) => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return data.slice(start, end);
  };

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const statusActions: Record<string, string[]> = {
    Pending: ['Confirmed', 'Cancelled'], // Đã đặt -> Đã xác nhận hoặc Đã hủy
    Confirmed: ['Processing', 'Cancelled'], // Đã xác nhận -> Đang xử lý hoặc Đã hủy
    Processing: ['Shipped', 'Cancelled'], // Đang xử lý -> Đã giao cho vận chuyển hoặc Đã hủy
    Shipped: ['Delivered', 'Cancelled'], // Đã giao cho vận chuyển -> Đã giao hoặc Đã hủy
    Delivered: [], // Final state - Đã giao
    Cancelled: [], // Final state - Đã hủy
  };

  useEffect(() => {
    const tableElement = document.querySelector('table');
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, [currentPage]);

  const columns = [
    { key: '_id', label: 'Mã đơn hàng' },
    // { key: 'UserID', label: 'Khách hàng' },
    { key: 'OrderDate', label: 'Ngày đặt' },
    {
      key: 'TotalAmount',
      label: 'Tổng tiền',
      render: (order: OrderResponse) => `${order.TotalAmount?.toLocaleString('vi-VN')} đồng`, // ✅ Hiển thị ở đây
    },
    { key: 'CountItem', label: 'Số sản phẩm' },
    {
      key: 'Status',
      label: 'Trạng thái đơn',
      render: (order: OrderResponse) => {
        const statusClass = getStatusColor(order.Status || '');

        return (
          <span
            className={`
      px-3 py-1 rounded-md text-sm font-medium transition
        ${statusClass}
      `}
          >
            {order.Status || 'Chưa có'}
          </span>
        );
      },
    },
    // { key: 'PaymentMethod', label: 'Thanh toán' },

    {
      key: 'actions',
      label: 'Thao tác',
      render: (order: OrderResponse) => {
        const possibleActions = statusActions[order.Status || ''] || [];

        return (
          <div className='flex flex-col gap-2'>
            <button
              onClick={() => handleViewOrder(order)}
              className='px-3 py-1 rounded-md text-sm font-medium transition hover:underline bg-gray-100 text-gray-800'
            >
              Xem
            </button>

            {possibleActions.length > 0 &&
              possibleActions.map((status) => (
                <button
                  key={status}
                  onClick={() => handleChangeStatus(order._id, status)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition ${getStatusColor(
                    status,
                  )} hover:underline `}
                >
                  {status}
                </button>
              ))}
          </div>
        );
      },
    },
  ];

  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewOrder = (order: OrderResponse) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'Pending': // Đã đặt
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
      case 'Confirmed': // Đã xác nhận
        return 'bg-purple-100 text-purple-800 hover:bg-purple-200';
      case 'Processing': // Đang xử lý
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'Shipped': // Đã giao cho vận chuyển
        return 'bg-pink-100 text-pink-800 hover:bg-pink-200';
      case 'Delivered': // Đã giao
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'Cancelled': // Đã hủy
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  const handleChangeStatus = async (orderId: string, newStatus: string) => {
    if (!confirm(`Bạn có chắc muốn đổi trạng thái thành ${newStatus}?`)) return;

    try {
      const updatedOrder = await apiUpdateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o)));
    } catch (error) {
      alert('❌ Không thể cập nhật trạng thái. Vui lòng thử lại.');
    }
    // TODO: Gọi API cập nhật trạng thái server
    console.log(`Đơn ${orderId} chuyển sang trạng thái: ${newStatus}`);
  };

  return (
    <div className='p-8 space-y-6'>
      <div>
        <h1 className='text-3xl font-bold text-foreground'>Quản lý Đơn hàng</h1>
        <p className='text-foreground-muted mt-2'>Quản lý và theo dõi tất cả các đơn hàng</p>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4'>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Tổng đơn hàng</p>
          <p className='text-2xl font-bold text-foreground mt-2'>{stats.total}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã đặt</p>
          <p className='text-2xl font-bold text-warning mt-2'>{stats.pending}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã xác nhận</p>
          <p className='text-2xl font-bold text-purple-600 mt-2'>{stats.confirmed}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đang xử lý</p>
          <p className='text-2xl font-bold text-primary mt-2'>{stats.processing}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã giao cho vận chuyển</p>
          <p className='text-2xl font-bold text-pink-600 mt-2'>{stats.shipped}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã giao</p>
          <p className='text-2xl font-bold text-success mt-2'>{stats.delivered}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã hủy</p>
          <p className='text-2xl font-bold text-red-600 mt-2'>{stats.cancelled}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4 col-span-full'>
          <p className='text-foreground-muted text-sm'>Doanh thu</p>
          <p className='text-2xl font-bold text-foreground mt-2'>
            ₫{(stats.totalRevenue / 1000000).toFixed(1)}M
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className='bg-surface border border-border rounded-lg p-6 space-y-4'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <Input
            placeholder='Tìm kiếm...'
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
          <select
            aria-label='tạm'
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả trạng thái</option>
            <option value='Pending'>Đã đặt</option>
            <option value='Confirmed'>Đã xác nhận</option>
            <option value='Processing'>Đang xử lý</option>
            <option value='Shipped'>Đã giao cho vận chuyển</option>
            <option value='Delivered'>Đã giao</option>
            <option value='Cancelled'>Đã hủy</option>
          </select>
          <select
            aria-label='sắp xếp theo tiền'
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='none'>Sắp xếp theo tổng tiền</option>
            <option value='amount-desc'>Tổng tiền giảm</option>
            <option value='amount-asc'>Tổng tiền tăng</option>
          </select>
          <Button variant='primary'>Tìm kiếm</Button>
        </div>
      </div>

      {loading && <p className='text-center text-foreground-muted'>Đang tải đơn hàng...</p>}
      {error && <p className='text-center text-danger mt-2'>{error}</p>}

      {/* BẢNG */}
      <Table columns={columns} data={paginateData(filteredOrders)} showActions={false} />

      {/* PHÂN TRANG */}
      <div className='flex justify-center items-center gap-4 mt-6'>
        <button
          className='px-4 py-2 bg-gray-200 rounded disabled:opacity-50'
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
        >
          ← Trang trước
        </button>

        <span className='text-sm text-foreground-muted'>
          Trang {currentPage} / {totalPages || 1}
        </span>

        <button
          className='px-4 py-2 bg-gray-200 rounded disabled:opacity-50'
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Trang sau →
        </button>
      </div>

      {/* CHI TIẾT ORDER */}
      {isModalOpen && selectedOrder && (
        <OrderDetailPage selectedOrder={selectedOrder} onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
}
