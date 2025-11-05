import { useState } from 'react';
import Input from '../shared/Input';
import Button from '../shared/Button';
import Table from '../shared/Table';

import { adminOrders } from '~/data/mockData';
import type { AdminOrder } from '~/types/admin';

export default function OrdersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const orders: AdminOrder[] = adminOrders;

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.orderStatus === 'Chờ xử lý').length,
    processing: orders.filter((o) => o.orderStatus === 'Đang xử lý').length,
    shipped: orders.filter((o) => o.orderStatus === 'Đang giao').length,
    delivered: orders.filter((o) => o.orderStatus === 'Đã giao').length,
    totalRevenue: orders.reduce(
      (sum, o) => sum + Number.parseInt(o.amount.replace(/[₫,.]/g, '')),
      0,
    ),
  };

  const filteredOrders = orders
    .filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || order.orderStatus === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'amount')
        return (
          Number.parseInt(b.amount.replace(/[₫,.]/g, '')) -
          Number.parseInt(a.amount.replace(/[₫,.]/g, ''))
        );
      return 0;
    });

  const columns = [
    { key: 'id', label: 'Mã đơn hàng' },
    { key: 'customer', label: 'Khách hàng' },
    { key: 'date', label: 'Ngày đặt' },
    { key: 'amount', label: 'Tổng tiền' },
    { key: 'items', label: 'Số sản phẩm' },
    { key: 'orderStatus', label: 'Trạng thái đơn' },
    { key: 'paymentStatus', label: 'Trạng thái thanh toán' },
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
            <option value='Chờ xử lý'>Chờ xử lý</option>
            <option value='Đang xử lý'>Đang xử lý</option>
            <option value='Đang giao'>Đang giao</option>
            <option value='Đã giao'>Đã giao</option>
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

      {/* Table */}
      <Table columns={columns} data={filteredOrders} />
    </div>
  );
}
