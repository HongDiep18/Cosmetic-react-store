import { useEffect, useState } from 'react';
import Table from '../shared/Table';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { useAccounts } from '~/modules/Admin/hooks/useAdminAccounts';
import type { CustomerResponse, ShipperResponse } from '~/modules/Admin/api/admin.api';

// import { adminCustomers, adminShippers } from '~/data/mockData';

export default function AccountsPage() {
  const [activeTab, setActiveTab] = useState('customers');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { customers, shippers, loading, error, fetchCustomers, fetchShippers } = useAccounts();

  useEffect(() => {
    if (activeTab === 'customers') {
      void fetchCustomers();
    } else {
      void fetchShippers();
    }
  }, [activeTab, fetchCustomers, fetchShippers]);

  // const [customers, setCustomers] = useState(adminCustomers);
  // const [shippers, setShippers] = useState(adminShippers);
  // const [loading] = useState(false);
  // const [error] = useState<string | null>(null);

  const customerStats = {
    total: customers.length,
    active: customers.filter((c) => c.Status === 'Active').length,
    inactive: customers.filter((c) => c.Status === 'Inactive').length,
    totalOrders: customers.reduce((sum, c) => sum + (c.TotalOrders || 0), 0),
  };

  const shipperStats = {
    total: shippers.length,
    active: shippers.filter((s) => s.Status === 'Active').length,
    inactive: shippers.filter((s) => s.Status === 'Inactive').length,
    totalDeliveries: shippers.reduce((sum, s) => sum + (s.TotalDeliveries || 0), 0),
  };

  // 🔍 Lọc dữ liệu theo search và trạng thái
  const filteredCustomers: CustomerResponse[] = customers.filter((customer) => {
    const matchesSearch =
      customer.FullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.Email ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || customer.Status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredShippers: ShipperResponse[] = shippers.filter((shipper) => {
    const matchesSearch =
      shipper.FullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (shipper.Email ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || shipper.Status === statusFilter;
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

      {/* Loading / Error */}
      {loading && <p className='text-center text-foreground-muted'>Đang tải dữ liệu...</p>}
      {error && <p className='text-center text-danger mt-2'>{error}</p>}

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
            aria-label='...'
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả trạng thái</option>
            <option value='Active'>Hoạt động</option>
            <option value='Inactive'>Vô hiệu hóa</option>
          </select>
          <Button variant='primary'>Tìm kiếm</Button>
        </div>
      </div>

      {/* Content */}
      {/* {activeTab === 'customers' && <Table columns={customerColumns} data={filteredCustomers} />}
      {activeTab === 'shippers' && <Table columns={shipperColumns} data={filteredShippers} />} */}

      {/* Content */}
      {activeTab === 'customers' && (
        <Table
          columns={customerColumns}
          data={filteredCustomers.map((c) => ({
            id: c.CustomerID,
            name: c.FullName,
            email: c.Email,
            phone: c.Phone,
            joinDate: new Date(c.CreatedAt ?? new Date()).toLocaleDateString('vi-VN'),
            totalOrders: c.TotalOrders,
            status: c.Status,
          }))}
        />
      )}

      {activeTab === 'shippers' && (
        <Table
          columns={shipperColumns}
          data={filteredShippers.map((s) => ({
            id: s.ShipperID,
            name: s.FullName,
            email: s.Email,
            phone: s.Phone,
            joinDate: s.CreatedAt ? new Date(s.CreatedAt).toLocaleDateString('vi-VN') : '',
            totalDeliveries: s.TotalDeliveries,
            status: s.Status,
          }))}
        />
      )}
    </div>
  );
}
