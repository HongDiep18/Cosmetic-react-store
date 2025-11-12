import { useEffect, useState } from 'react';
import Table from '../shared/Table';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { RegisterRequest, apiRegister } from '~/modules/Auth/api/auth.api';

import { useAccounts } from '~/modules/Admin/hooks/useAdminAccounts';
import {
  AccountResponse,
  apiUpdateUser,
  apiUpdateAccountStatus,
  apiUpdateShipper,
  apiRegisterShipper,
} from '~/modules/Admin/api/account.api';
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

  useEffect(() => {
    const savedTab = localStorage.getItem('activeTab');
    if (savedTab) {
      setActiveTab(savedTab);
    }
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, statusFilter]);

  const customerStats = {
    total: customers.length,
    active: customers.filter((c) => c.status === 'Active').length,
    inactive: customers.filter((c) => c.status === 'Inactive').length,
    totalOrders: customers.reduce((sum, c) => sum + (c.TotalOrders || 0), 0),
  };

  const shipperStats = {
    total: shippers.length,
    active: shippers.filter((s) => s.status === 'Active').length,
    inactive: shippers.filter((s) => s.status === 'Inactive').length,
    totalDeliveries: shippers.reduce((sum, s) => sum + (s.TotalDeliveries || 0), 0),
  };

  // 🔍 Lọc dữ liệu theo search và trạng thái
  const filteredCustomers: AccountResponse[] = customers.filter((customer) => {
    const matchesSearch =
      (customer.profile?.fullName ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.email ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredShippers: AccountResponse[] = shippers.filter((shipper) => {
    const matchesSearch =
      (shipper.profile?.fullName ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (shipper.email ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || shipper.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const customerColumns = [
    { key: 'index', label: 'STT' },
    // { key: 'id', label: 'ID' },
    // { key: 'userId', label: 'UserID' },
    { key: 'name', label: 'Họ tên' },
    { key: 'password', label: 'Mật khẩu' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Số điện thoại' },
    { key: 'address', label: 'Địa chỉ' },
    { key: 'joinDate', label: 'Ngày tham gia' },
    { key: 'totalOrders', label: 'Số đơn hàng' },
    { key: 'status', label: 'Trạng thái' },
  ];

  const shipperColumns = [
    { key: 'index', label: 'STT' },
    // { key: 'id', label: 'ID' },
    // { key: 'shipperId', label: 'ShipperID' },
    { key: 'name', label: 'Họ tên' },
    { key: 'password', label: 'Mật khẩu' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Số điện thoại' },
    { key: 'joinDate', label: 'Ngày tham gia' },
    { key: 'totalDeliveries', label: 'Số lần giao' },
    { key: 'status', label: 'Trạng thái' },
  ];

  // ----------------------------CRUD------------------------------------------
  const [formData, setFormData] = useState({
    idAccount: '',
    idUser: '',
    idShipper: '',
    roleName: '',

    fullName: '',
    password: '',
    email: '',
    phone: '',
    address: '',
    status: 'Active',
  });
  const [isEditing, setIsEditing] = useState(false);

  const [originalData, setOriginalData] = useState(formData);

  const isChanged = JSON.stringify(formData) !== JSON.stringify(originalData);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    if (isEditing) {
      console.log('❌ Hủy chế độ sửa, quay lại thêm mới');
    } else {
      console.log('🔄 Làm mới form nhập liệu');
    }

    setIsEditing(false);
    setFormData({
      idAccount: '',
      idUser: '',
      idShipper: '',
      roleName: '',
      fullName: '',
      password: '',
      email: '',
      phone: '',
      address: '',
      status: 'Active',
    });
    setOriginalData({
      idAccount: '',
      idUser: '',
      idShipper: '',

      roleName: '',
      fullName: '',
      password: '',
      email: '',
      phone: '',
      address: '',
      status: 'Active',
    });
  };

  const handleSubmit = async () => {
    try {
      // Cập Nhật
      if (isEditing) {
        // Cập nhật trạng thái Account (Active / Inactive)
        if (formData.idAccount && formData.status != originalData.status) {
          await apiUpdateAccountStatus(formData.idAccount, formData.status);
          console.log('Đã cập nhật trạng thái Account');
        }
        alert('✅ Cập nhật tài khoản thành công!');

        // Cập nhật thông tin user hoặc shipper (dùng account_id)
        if (formData.roleName === 'User' && formData.idAccount) {
          await apiUpdateUser(formData.idAccount, {
            FullName: formData.fullName,
            Phone: formData.phone,
            Address: formData.address,
          });
          console.log('Đã cập nhật thông tin User');
        }
        // Cập nhật thông tin shipper
        else if (formData.roleName === 'Shipper' && formData.idAccount) {
          await apiUpdateShipper(formData.idAccount, {
            FullName: formData.fullName,
            Phone: formData.phone,
          });
          console.log('Đã cập nhật thông tin Shipper');
        }

        localStorage.setItem('activeTab', activeTab);
        window.location.reload();
      } else {
        console.log('🟢 Thêm tài khoản mới:', formData);

        // Gửi yêu cầu đăng ký user mới
        const payload: RegisterRequest = {
          Email: formData.email,
          Password: formData.password,
          FullName: formData.fullName,
          Phone: formData.phone,
          Address: formData.address,
        };
        console.log(' 🚀 Payload đăng ký:', payload);

        if (activeTab === 'customers') {
          const newUser = await apiRegister(payload);
          console.log('🧍 Đăng ký User thành công:', newUser);
        } else if (activeTab === 'shippers') {
          const newShipper = await apiRegisterShipper(payload);
          console.log('🚚 Đăng ký Shipper thành công:', newShipper);
        }

        alert('✅ Thêm tài khoản thành công!');
        window.location.reload();
      }

      // Reset form sau khi hoàn tất
      setFormData({
        idAccount: '',
        idUser: '',
        idShipper: '',
        roleName: '',
        fullName: '',
        password: '',
        email: '',
        phone: '',
        address: '',
        status: 'Active',
      });

      setIsEditing(false);
    } catch (error) {
      console.error('Lỗi khi thêm/cập nhật tài khoản:', error);
      alert('Thao tác thất bại!');
    }
  };

  const handleEdit = (item: any) => {
    console.log(' handleEdit() được gọi với item:', item);

    const newData = {
      idAccount: item.id ?? '', // sửa lại
      idUser: item.userId ?? '', // sửa lại
      idShipper: item.shipperId ?? '',
      roleName: item.roleName ?? '',
      fullName: item.name ?? '',
      password: item.password ?? '',
      email: item.email ?? '',
      phone: item.phone ?? '',
      address: item.address ?? '',
      status: item.status ?? 'Active',
    };

    setFormData(newData);
    setOriginalData(newData);

    console.log('🟢 setFormData với:', newData);

    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const EditButton = ({ account, onEdit }: { account: any; onEdit: (acc: any) => void }) => {
    return (
      <button
        onClick={() => {
          console.log('Nút SỬA được bấm cho account:', account);
          onEdit(account);
        }}
        className='bg-black hover:bg-gray-800 text-white px-3 py-1 rounded'
      >
        Sửa
      </button>
    );
  };
  // ---------------------------PHÂN TRANG-------------------------------------------
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const paginateData = <T,>(data: T[]) => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return data.slice(start, end);
  };

  const totalPages =
    activeTab === 'customers'
      ? Math.ceil(filteredCustomers.length / itemsPerPage)
      : Math.ceil(filteredShippers.length / itemsPerPage);

  useEffect(() => {
    const tableElement = document.querySelector('table');
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, [currentPage]);

  // ----------------------------------------------------------------------------------

  return (
    <div className='p-8 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Quản lý Tài khoản</h1>
          <p className='text-foreground-muted mt-2'>Quản lý tất cả các tài khoản trong hệ thống</p>
        </div>
      </div>

      {/* Tabs */}
      <div className='flex gap-4 border-b border-border'>
        <button
          onClick={() => {
            setActiveTab('customers');
            localStorage.setItem('activeTab', 'customers');
            handleCancel();
          }}
          className={`px-6 py-3 font-medium border-b-2 transition-colors ${
            activeTab === 'customers'
              ? 'border-primary text-primary'
              : 'border-transparent text-foreground-muted hover:text-foreground'
          }`}
        >
          Khách hàng
        </button>
        <button
          onClick={() => {
            setActiveTab('shippers'), handleCancel();
            localStorage.setItem('activeTab', 'shippers');
          }}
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
          {/* <Button variant='primary'>Tìm kiếm</Button> */}
        </div>
      </div>

      {/* Form thêm / sửa tài khoản */}
      <div
        className='bg-surface border border-border rounded-lg p-6'
        // key={isEditing ? formData.id || 'edit' : 'new'}
      >
        <h2 className='text-xl font-semibold mb-4'>
          {isEditing ? 'Sửa tài khoản' : 'Thêm tài khoản'}
        </h2>

        {/* Dòng 1: Email + Password */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 items-end mb-4'>
          <Input
            placeholder='Email'
            name='email'
            value={formData.email}
            onChange={handleInputChange}
            disabled={isEditing}
          />
          <Input
            type='password'
            placeholder='Mật khẩu'
            name='password'
            value={formData.password}
            onChange={handleInputChange}
            disabled={isEditing}
          />
        </div>

        {/* Dòng 2: các trường còn lại */}
        <div
          className={`grid gap-4 items-end ${
            activeTab === 'shippers' ? 'md:grid-cols-3' : 'md:grid-cols-4'
          }`}
        >
          <Input
            placeholder='Họ tên'
            name='fullName'
            value={formData.fullName}
            onChange={handleInputChange}
          />
          <Input
            placeholder='Số điện thoại'
            name='phone'
            value={formData.phone}
            onChange={handleInputChange}
          />

          {activeTab !== 'shippers' && (
            <Input
              placeholder='Địa chỉ'
              name='address'
              value={formData.address}
              onChange={handleInputChange}
            />
          )}

          <select
            aria-label='Trạng thái'
            name='status'
            value={formData.status}
            onChange={handleInputChange}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='Active'>Active</option>
            <option value='Inactive'>Inactive</option>
          </select>
        </div>

        {/* Nút Thêm / Cập nhật */}
        <div className='flex justify-center gap-4 mt-6'>
          <Button
            onClick={() => {
              if (!isEditing || isChanged) handleSubmit(); // ✅ chặn submit khi chưa đổi
            }}
            disabled={isEditing && !isChanged}
            className={`min-w-[150px] px-6 py-2 rounded text-white font-medium transition-colors ${
              isEditing
                ? isChanged
                  ? 'bg-black hover:bg-gray-800' // có thay đổi
                  : 'bg-gray-400 cursor-not-allowed' // chưa thay đổi
                : 'bg-black hover:bg-gray-800' // ✅ thêm mới -> màu đen
            }`}
          >
            {isEditing ? 'Cập nhật' : 'Thêm'}
          </Button>

          <Button
            onClick={handleCancel}
            className='min-w-[150px] px-6 py-2 rounded-sm 
               bg-white text-black border border-black 
               hover:bg-gray-100 transition-colors font-medium'
          >
            {isEditing ? 'Hủy sửa' : 'Làm mới'}
          </Button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'customers' && (
        <Table
          columns={customerColumns}
          data={paginateData(
            filteredCustomers
              .filter((c) => c.role == 'User')
              .map((c, index) => ({
                index: index + 1,
                id: c._id,
                userId: c._id,
                name: c.profile?.fullName ?? '',
                password: '********',
                email: c.email,
                phone: c.profile?.phone ?? '',
                address: c.profile?.address ?? '',
                joinDate: new Date(c.createdAt ?? new Date()).toLocaleDateString('vi-VN'),
                totalOrders: c.TotalOrders,
                status: c.status,
                actions: (
                  <EditButton
                    account={{
                      id: c._id,
                      userId: c._id,
                      shipperId: '',
                      roleName: c.role,
                      name: c.profile?.fullName ?? '',
                      password: c.passwordHash ?? '',
                      address: c.profile?.address ?? '',
                      email: c.email ?? '',
                      phone: c.profile?.phone ?? '',
                      status: c.status ?? '',
                    }}
                    onEdit={handleEdit}
                  />
                ),
              })),
          )}
        />
      )}

      {activeTab === 'shippers' && (
        <Table
          columns={shipperColumns}
          data={paginateData(
            filteredShippers
              .filter((c) => c.role == 'Shipper')
              .map((s, index) => ({
                index: index + 1,
                id: s._id,
                shipperId: s._id,
                name: s.profile?.fullName ?? '',
                password: '********',
                email: s.email,
                phone: s.profile?.phone ?? '',
                joinDate: new Date(s.createdAt ?? new Date()).toLocaleDateString('vi-VN'),
                totalDeliveries: s.TotalDeliveries,
                status: s.status,
                actions: (
                  <EditButton
                    account={{
                      id: s._id,
                      shipperId: s._id,
                      userId: '',
                      roleName: 'Shipper',
                      name: s.profile?.fullName ?? '',
                      password: s.passwordHash ?? '',
                      address: s.profile?.address ?? '',
                      email: s.email,
                      phone: s.profile?.phone ?? '',
                      status: s.status,
                    }}
                    onEdit={handleEdit}
                  />
                ),
              })),
          )}
        />
      )}

      {/* Phân trang */}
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
