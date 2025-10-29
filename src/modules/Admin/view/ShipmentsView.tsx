import { useState, useEffect } from 'react';
import Table from '../shared/Table';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { adminShippers } from '~/data/mockData';
import { getShipmentStats, type ShipmentStatsOut } from '../api/shipments.api';
import { getAllShipments, type ShipmentOut } from '../api/shipments.api';

export default function ShipmentsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [shipperFilter, setShipperFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [stats, setStats] = useState<ShipmentStatsOut>({
    TotalShipments: 0,
    Preparing: 0,
    Delivering: 0,
    Delivered: 0,
  });
  const [shipments, setShipments] = useState<ShipmentOut[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsData, shipmentsData] = await Promise.all([
          getShipmentStats(),
          getAllShipments(),
        ]);
        setStats(statsData);
        setShipments(shipmentsData as ShipmentOut[]);
      } catch (err) {
        console.error('Error fetching shipments or stats:', err);
        setError('Không thể tải dữ liệu vận đơn');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredShipments = shipments.filter((shipment) => {
    const matchesSearch =
      (shipment.ShipmentID ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (shipment.OrderID ?? '').toLowerCase().includes(searchTerm.toLowerCase());

    const s = (shipment.Status ?? '').toLowerCase();
    const f = statusFilter.toLowerCase();
    const matchesStatus =
      statusFilter === 'all' ||
      s === f ||
      s.includes(f) ||
      (f === 'chuẩn bị' && s.includes('prepar')) ||
      (f === 'đang giao' && (s.includes('deliver') || s.includes('in'))) ||
      (f === 'đã giao' && s.includes('deliver'));

    const matchesShipper =
      shipperFilter === 'all' || (shipment.ShipperName ?? '') === shipperFilter;
    return matchesSearch && matchesStatus && matchesShipper;
  });

  const columns = [
    { key: 'ShipmentID', label: 'Mã vận đơn' },
    { key: 'OrderID', label: 'Mã đơn hàng' },
    { key: 'ShipperName', label: 'Tên Shipper' },
    { key: 'EstimatedDeliveryDate', label: 'Ngày dự kiến' },
    { key: 'ActualDeliveryDate', label: 'Ngày thực tế' },
    { key: 'Status', label: 'Trạng thái' },
  ];

  const shippers = adminShippers.map((s) => s.FullName);

  return (
    <div className='p-8 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Quản lý Giao hàng</h1>
          <p className='text-foreground-muted mt-2'>Theo dõi và quản lý các vận đơn</p>
        </div>
        <Button variant='primary'>+ Tạo vận đơn</Button>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Tổng vận đơn</p>
          <p className='text-2xl font-bold text-foreground mt-2'>{stats.TotalShipments}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Chuẩn bị</p>
          <p className='text-2xl font-bold text-warning mt-2'>{stats.Preparing}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đang giao</p>
          <p className='text-2xl font-bold text-primary mt-2'>{stats.Delivering}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã giao</p>
          <p className='text-2xl font-bold text-success mt-2'>{stats.Delivered}</p>
        </div>
      </div>

      {/* Filters */}
      <div className='bg-surface border border-border rounded-lg p-6'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <Input
            placeholder='Tìm kiếm vận đơn hoặc đơn hàng...'
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả trạng thái</option>
            <option value='Chuẩn bị'>Chuẩn bị</option>
            <option value='Đang giao'>Đang giao</option>
            <option value='Đã giao'>Đã giao</option>
          </select>
          <select
            value={shipperFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setShipperFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả Shipper</option>
            {shippers.map((shipper) => (
              <option key={shipper} value={shipper}>
                {shipper}
              </option>
            ))}
          </select>
          <Button variant='primary'>Lọc</Button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className='p-6 bg-surface border border-border rounded'>Đang tải vận đơn...</div>
      ) : error ? (
        <div className='p-6 bg-surface border border-border rounded text-destructive'>{error}</div>
      ) : (
        <Table columns={columns} data={filteredShipments as unknown as Record<string, unknown>[]} />
      )}
    </div>
  );
}
