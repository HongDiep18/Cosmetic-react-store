import { useState } from 'react';
import Button from '../shared/Button';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('revenue');
  const [dateRange, setDateRange] = useState('month');

  const revenueData = {
    month: { total: '₫125,000,000', orders: 245, average: '₫510,204', growth: '+12.5%' },
    week: { total: '₫28,500,000', orders: 56, average: '₫508,929', growth: '+5.2%' },
    day: { total: '₫4,200,000', orders: 8, average: '₫525,000', growth: '+2.1%' },
  };

  const topProducts = [
    { name: 'Kem dưỡng da', sales: 450, revenue: '₫202,500,000', growth: '+15%' },
    { name: 'Serum Vitamin C', sales: 320, revenue: '₫208,000,000', growth: '+8%' },
    { name: 'Mascara', sales: 280, revenue: '₫98,000,000', growth: '+12%' },
    { name: 'Phấn nước', sales: 210, revenue: '₫58,800,000', growth: '+5%' },
  ];

  const topCustomers = [
    { name: 'Nguyễn Thị A', orders: 15, spent: '₫45,000,000', status: 'VIP' },
    { name: 'Trần Văn B', orders: 12, spent: '₫38,500,000', status: 'Thường xuyên' },
    { name: 'Phạm Thị C', orders: 10, spent: '₫32,000,000', status: 'Thường xuyên' },
    { name: 'Lê Văn D', orders: 8, spent: '₫28,000,000', status: 'Mới' },
  ];

  const shipmentStats = {
    onTime: '92%',
    delayed: '5%',
    cancelled: '3%',
    avgDeliveryTime: '2.3 ngày',
  };

  const currentData = revenueData[dateRange as keyof typeof revenueData];

  return (
    <div className='p-8 space-y-6'>
      <div>
        <h1 className='text-3xl font-bold text-foreground'>Báo cáo & Thống kê</h1>
        <p className='text-foreground-muted mt-2'>Phân tích chi tiết hiệu quả kinh doanh</p>
      </div>

      {/* Report Type Selection */}
      <div className='bg-surface border border-border rounded-lg p-6'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <button
            onClick={() => setReportType('revenue')}
            className={`p-4 rounded-lg border-2 transition-colors ${
              reportType === 'revenue'
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary'
            }`}
          >
            <p className='font-semibold text-foreground'>Báo cáo Doanh thu</p>
            <p className='text-sm text-foreground-muted mt-1'>Phân tích doanh thu</p>
          </button>
          <button
            onClick={() => setReportType('products')}
            className={`p-4 rounded-lg border-2 transition-colors ${
              reportType === 'products'
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary'
            }`}
          >
            <p className='font-semibold text-foreground'>Báo cáo Sản phẩm</p>
            <p className='text-sm text-foreground-muted mt-1'>Sản phẩm bán chạy</p>
          </button>
          <button
            onClick={() => setReportType('customers')}
            className={`p-4 rounded-lg border-2 transition-colors ${
              reportType === 'customers'
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary'
            }`}
          >
            <p className='font-semibold text-foreground'>Báo cáo Khách hàng</p>
            <p className='text-sm text-foreground-muted mt-1'>Khách hàng hàng đầu</p>
          </button>
          <button
            onClick={() => setReportType('shipments')}
            className={`p-4 rounded-lg border-2 transition-colors ${
              reportType === 'shipments'
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary'
            }`}
          >
            <p className='font-semibold text-foreground'>Báo cáo Giao hàng</p>
            <p className='text-sm text-foreground-muted mt-1'>Hiệu suất giao hàng</p>
          </button>
        </div>
      </div>

      {/* Report Content */}
      <div className='bg-surface border border-border rounded-lg p-6'>
        {reportType === 'revenue' && (
          <div className='space-y-6'>
            <div className='flex items-center justify-between'>
              <h3 className='text-lg font-bold text-foreground'>Báo cáo Doanh thu</h3>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
              >
                <option value='day'>Hôm nay</option>
                <option value='week'>Tuần này</option>
                <option value='month'>Tháng này</option>
              </select>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Tổng doanh thu</p>
                <p className='text-2xl font-bold text-primary mt-2'>{currentData.total}</p>
              </div>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Số lượng đơn hàng</p>
                <p className='text-2xl font-bold text-accent mt-2'>{currentData.orders}</p>
              </div>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Giá trị trung bình</p>
                <p className='text-2xl font-bold text-primary mt-2'>{currentData.average}</p>
              </div>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Tăng trưởng</p>
                <p className='text-2xl font-bold text-success mt-2'>{currentData.growth}</p>
              </div>
            </div>
          </div>
        )}
        {reportType === 'products' && (
          <div className='space-y-4'>
            <h3 className='text-lg font-bold text-foreground'>Sản phẩm bán chạy nhất</h3>
            <div className='space-y-3'>
              {topProducts.map((product) => (
                <div
                  key={product.name}
                  className='flex items-center justify-between p-4 bg-surface-light rounded'
                >
                  <div className='flex-1'>
                    <p className='font-medium text-foreground'>{product.name}</p>
                    <p className='text-sm text-foreground-muted'>{product.sales} bán</p>
                  </div>
                  <div className='text-right'>
                    <p className='font-bold text-primary'>{product.revenue}</p>
                    <p className='text-sm text-success'>{product.growth}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {reportType === 'customers' && (
          <div className='space-y-4'>
            <h3 className='text-lg font-bold text-foreground'>Khách hàng mua nhiều nhất</h3>
            <div className='space-y-3'>
              {topCustomers.map((customer) => (
                <div
                  key={customer.name}
                  className='flex items-center justify-between p-4 bg-surface-light rounded'
                >
                  <div className='flex-1'>
                    <p className='font-medium text-foreground'>{customer.name}</p>
                    <p className='text-sm text-foreground-muted'>{customer.orders} đơn hàng</p>
                  </div>
                  <div className='text-right'>
                    <p className='font-bold text-primary'>{customer.spent}</p>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        customer.status === 'VIP'
                          ? 'bg-primary/20 text-primary'
                          : 'bg-surface text-foreground-muted'
                      }`}
                    >
                      {customer.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {reportType === 'shipments' && (
          <div className='space-y-4'>
            <h3 className='text-lg font-bold text-foreground'>Hiệu suất Giao hàng</h3>
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Đúng hạn</p>
                <p className='text-2xl font-bold text-success mt-2'>{shipmentStats.onTime}</p>
              </div>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Trễ hạn</p>
                <p className='text-2xl font-bold text-warning mt-2'>{shipmentStats.delayed}</p>
              </div>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Hủy</p>
                <p className='text-2xl font-bold text-danger mt-2'>{shipmentStats.cancelled}</p>
              </div>
              <div className='p-4 bg-surface-light rounded'>
                <p className='text-foreground-muted text-sm'>Thời gian giao trung bình</p>
                <p className='text-2xl font-bold text-primary mt-2'>
                  {shipmentStats.avgDeliveryTime}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Export Button */}
      <div className='flex gap-4'>
        <Button variant='primary'>Xuất Excel</Button>
        <Button variant='secondary'>Xuất PDF</Button>
      </div>
    </div>
  );
}
