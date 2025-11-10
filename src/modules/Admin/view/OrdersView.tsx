import { useEffect, useState } from 'react';

import Input from '../shared/Input';
import Button from '../shared/Button';
import Table from '../shared/Table';

// import { adminOrders } from '~/data/mockData';
// import type { AdminOrder } from '~/types/admin';
import { apiGetOrderList, OrderResponse } from '~/modules/Admin/api/order.api';

export default function OrdersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await apiGetOrderList();
        setOrders(data);
      } catch (err: any) {
        console.error('Lỗi tải đơn hàng:', err);
        setError('Không thể tải danh sách đơn hàng');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);
  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.Status === 'Pending').length,
    processing: orders.filter((o) => o.Status === 'Processing').length,
    shipped: orders.filter((o) => o.Status === 'Shipped').length,
    delivered: orders.filter((o) => o.Status === 'Delivered').length,
    totalRevenue: orders.reduce((sum, o) => sum + (o.TotalAmount || 0), 0),
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.OrderID?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.UserID?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.Status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paginateData = <T,>(data: T[]) => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return data.slice(start, end);
  };

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  useEffect(() => {
    const tableElement = document.querySelector('table');
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, [currentPage]);

  const columns = [
    { key: '_id', label: 'Mã đơn hàng' },
    { key: 'UserID', label: 'Khách hàng' },
    { key: 'OrderDate', label: 'Ngày đặt' },
    { key: 'TotalAmount', label: 'Tổng tiền' },
    { key: 'CountItem', label: 'Số sản phẩm' },
    { key: 'Status', label: 'Trạng thái đơn' },
    { key: 'PaymentMethod', label: 'Phương thức thanh toán' },
  ];

  return (
    <div className='p-8 space-y-6'>
      <div>
        <h1 className='text-3xl font-bold text-foreground'>Quản lý Đơn hàng</h1>
        <p className='text-foreground-muted mt-2'>Quản lý và theo dõi tất cả các đơn hàng</p>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4'>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Tổng đơn hàng</p>
          <p className='text-2xl font-bold text-foreground mt-2'>{stats.total}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Chờ xử lý</p>
          <p className='text-2xl font-bold text-warning mt-2'>{stats.pending}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đang xử lý</p>
          <p className='text-2xl font-bold text-primary mt-2'>{stats.processing}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đang giao</p>
          <p className='text-2xl font-bold text-primary mt-2'>{stats.shipped}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã giao</p>
          <p className='text-2xl font-bold text-success mt-2'>{stats.delivered}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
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
            placeholder='Tìm kiếm mã đơn hoặc tên khách hàng...'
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
            <option value='Pending'>Chờ xử lý</option>
            <option value='Processing'>Đang xử lý</option>
            <option value='Shipped'>Đang giao</option>
            <option value='Delivered'>Đã giao</option>
            <option value='Cancelled'>Bị Hủy</option>
          </select>
          <select
            aria-label='tạm'
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='date'>Sắp xếp theo ngày</option>
            <option value='amount'>Sắp xếp theo tiền</option>
          </select>
          <Button variant='primary'>Tìm kiếm</Button>
        </div>
      </div>

      {loading && <p className='text-center text-foreground-muted'>Đang tải đơn hàng...</p>}
      {error && <p className='text-center text-danger mt-2'>{error}</p>}

      {/* BẢNG */}
      <Table
        columns={columns}
        data={paginateData(
          filteredOrders.map((order, index) => ({
            index: (currentPage - 1) * itemsPerPage + index + 1,
            ...order,
            // OrderDate: new Date(order.OrderDate).toLocaleDateString('vi-VN'),
            TotalAmount: `${order.TotalAmount?.toLocaleString('vi-VN')} đ`,
          })),
        )}
      />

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
    </div>
  );
}
