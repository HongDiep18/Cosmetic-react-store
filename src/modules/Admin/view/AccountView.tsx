import { useState } from 'react';
import Table from '../shared/Table';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { adminCustomers, adminShippers } from '~/data/mockData';
import type { Customer, Shipper } from '~/types/admin';

export default function AccountsPage() {
  const [activeTab, setActiveTab] = useState('customers');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const customers: Customer[] = adminCustomers;
  const shippers: Shipper[] = adminShippers;

  const customerStats = {
    total: customers.length,
    active: customers.filter((c) => c.status === 'Hoạt động').length,
    inactive: customers.filter((c) => c.status === 'Vô hiệu hóa').length,
    totalOrders: customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0),
  };

  const shipperStats = {
    total: shippers.length,
    active: shippers.filter((s) => s.status === 'Hoạt động').length,
    inactive: shippers.filter((s) => s.status === 'Vô hiệu hóa').length,
    totalDeliveries: shippers.reduce((sum, s) => sum + (s.totalDeliveries || 0), 0),
  };

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.email ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredShippers = shippers.filter((shipper) => {
    const matchesSearch =
      shipper.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (shipper.email ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || shipper.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const customerColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Họ tên' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Số điện thoại' },
    { key: 'joinDate', label: 'Ngày tham gia' },
    { key: 'totalOrders', label: 'Số đơn hàng' },
    { key: 'status', label: 'Trạng thái' },
  ];

  const shipperColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Họ tên' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Số điện thoại' },
    { key: 'joinDate', label: 'Ngày tham gia' },
    { key: 'totalDeliveries', label: 'Số lần giao' },
    { key: 'status', label: 'Trạng thái' },
  ];

  return (
    <div className='p-8 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Quản lý Tài khoản</h1>
          <p className='text-foreground-muted mt-2'>Quản lý tất cả các tài khoản trong hệ thống</p>
        </div>
        <Button variant='primary'>+ Thêm tài khoản</Button>
      </div>

      {/* Tabs */}
      <div className='flex gap-4 border-b border-border'>
        <button
          onClick={() => setActiveTab('customers')}
          className={`px-6 py-3 font-medium border-b-2 transition-colors ${
            activeTab === 'customers'
              ? 'border-primary text-primary'
              : 'border-transparent text-foreground-muted hover:text-foreground'
          }`}
        >
          Khách hàng
        </button>
        <button
          onClick={() => setActiveTab('shippers')}
          className={`px-6 py-3 font-medium border-b-2 transition-colors ${
            activeTab === 'shippers'
              ? 'border-primary text-primary'
              : 'border-transparent text-foreground-muted hover:text-foreground'
          }`}
        >
          Người giao hàng
        </button>
      </div>

      {/* Statistics */}
      {activeTab === 'customers' && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Tổng khách hàng</p>
            <p className='text-2xl font-bold text-foreground mt-2'>{customerStats.total}</p>
          </div>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Hoạt động</p>
            <p className='text-2xl font-bold text-success mt-2'>{customerStats.active}</p>
          </div>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Vô hiệu hóa</p>
            <p className='text-2xl font-bold text-danger mt-2'>{customerStats.inactive}</p>
          </div>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Tổng đơn hàng</p>
            <p className='text-2xl font-bold text-foreground mt-2'>{customerStats.totalOrders}</p>
          </div>
        </div>
      )}

      {activeTab === 'shippers' && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Tổng shipper</p>
            <p className='text-2xl font-bold text-foreground mt-2'>{shipperStats.total}</p>
          </div>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Hoạt động</p>
            <p className='text-2xl font-bold text-success mt-2'>{shipperStats.active}</p>
          </div>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Vô hiệu hóa</p>
            <p className='text-2xl font-bold text-danger mt-2'>{shipperStats.inactive}</p>
          </div>
          <div className='bg-surface border border-border rounded-lg p-4'>
            <p className='text-foreground-muted text-sm'>Tổng lần giao</p>
            <p className='text-2xl font-bold text-foreground mt-2'>
              {shipperStats.totalDeliveries}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className='bg-surface border border-border rounded-lg p-6'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <Input
            placeholder='Tìm kiếm theo tên hoặc email...'
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả trạng thái</option>
            <option value='Hoạt động'>Hoạt động</option>
            <option value='Vô hiệu hóa'>Vô hiệu hóa</option>
          </select>
          <Button variant='primary'>Tìm kiếm</Button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'customers' && <Table columns={customerColumns} data={filteredCustomers} />}
      {activeTab === 'shippers' && <Table columns={shipperColumns} data={filteredShippers} />}
    </div>
  );
}
