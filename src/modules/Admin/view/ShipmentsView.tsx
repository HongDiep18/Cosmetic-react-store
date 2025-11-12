import { useState, useEffect, useCallback } from 'react';
import Table from '../shared/Table';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { adminShippers } from '~/data/mockData';
import { ShipmentStatus } from '~/types/shipment';
import { updateShipment } from '../api/shipments.api';
import {
  getShipmentStats,
  type ShipmentStatsOut,
  getAllShipments,
  type ShipmentOut,
  getAllOrders,
  type OrderOut,
  getAllShippers,
  getShipment,
  type ShipperOut,
  createShipment,
  type ShipmentCreate,
  getOrdersReadyForShipment,
} from '../api/shipments.api';

export default function ShipmentsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [shipperFilter, setShipperFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [stats, setStats] = useState<ShipmentStatsOut>({
    TotalShipments: 0,
    Pending: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
  });
  const [shipments, setShipments] = useState<ShipmentOut[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [shippersApi, setShippersApi] = useState<ShipperOut[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<ShipmentOut | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Trạng thái Modal/form
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [formOrderId, setFormOrderId] = useState<string>('');
  const [formShipperId, setFormShipperId] = useState<string>('');
  const [formTrackingNumber, setFormTrackingNumber] = useState<string>('');
  const [formStatus, setFormStatus] = useState<ShipmentStatus>(ShipmentStatus.PENDING);
  const [formEstimatedDate, setFormEstimatedDate] = useState<string>('');
  const [creating, setCreating] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch stats first separately so we can surface detailed errors if it fails
      try {
        const statsData = await getShipmentStats();
        setStats({
          TotalShipments: (statsData && (statsData as any).TotalShipments) ?? 0,
          Pending: (statsData && (statsData as any).Pending) ?? 0,
          Processing: (statsData && (statsData as any).Processing) ?? 0,
          Shipped: (statsData && (statsData as any).Shipped) ?? 0,
          Delivered: (statsData && (statsData as any).Delivered) ?? 0,
        });
      } catch (statErr: any) {
        console.error(
          'Fshipments/statsailed to load shipment stats:',
          statErr?.response ?? statErr,
        );
        setError(
          `Lỗi tải thống kê vận đơn: ${statErr?.response?.status ?? ''} ${
            statErr?.response?.data ?? statErr?.message ?? ''
          }`.trim(),
        );
      }

      // Fetch remaining data one-by-one so we can surface which call fails
      try {
        // First try a plain fetch to the exact backend URL to bypass axios/baseURL issues
        try {
          const raw = await fetch('http://localhost:8000/api/shipments/list-all');
          if (raw.ok) {
            const data = await raw.json();
            console.debug(
              '[ShipmentsView] fetched shipments via fetch()',
              (data as any)?.length ?? 0,
            );
            setShipments(data as ShipmentOut[]);
          } else {
            console.warn('[ShipmentsView] fetch() returned', raw.status, raw.statusText);
            // fallback to axios candidate resolver
            const shipmentsData = await getAllShipments();
            setShipments(shipmentsData as ShipmentOut[]);
          }
        } catch (sErr: any) {
          console.error('[ShipmentsView] failed to load shipments (fetch+axios fallback)', sErr);
          setError('Không thể tải danh sách vận đơn: ' + ((sErr as any)?.message ?? String(sErr)));
        }
      } catch (sErr: any) {
        console.error(
          '[ShipmentsView] failed to load shipments',
          sErr?.response?.config?.url ?? '',
          sErr?.response?.status ?? '',
          sErr?.response?.data ?? sErr.message ?? sErr,
        );
        setError('Không thể tải danh sách vận đơn: ' + ((sErr as any)?.message ?? String(sErr)));
      }

      try {
        const ordersData = await getAllOrders();
        console.debug('[ShipmentsView] raw orders data:', ordersData);

        if (!Array.isArray(ordersData)) {
          console.error('[ShipmentsView] ordersData is not an array:', ordersData);
          throw new Error('Orders data is not in expected format');
        }

        if (ordersData.length === 0) {
          console.warn('[ShipmentsView] ordersData is empty array');
        }

        // Normalize orders: ensure we have an OrderID (fallback to id/_id) and clean Status
        const normalized = (ordersData as any[]).map((o) => {
          const orderId = o.OrderID ?? o.OrderId ?? o.id ?? o._id ?? '';
          console.debug('[ShipmentsView] processing order:', o);
          return {
            ...o,
            OrderID: String(orderId),
            Status: (o.Status ?? '').toString().trim(),
          } as OrderOut;
        });
        setOrders(normalized);
        console.debug('[ShipmentsView] normalized orders full data:', normalized);
      } catch (oErr: any) {
        console.error(
          '[ShipmentsView] failed to load orders',
          oErr?.response?.config?.url ?? '',
          oErr?.response?.status ?? '',
          oErr?.response?.data ?? oErr.message ?? oErr,
        );
        // don't overwrite a more specific shipments error
        if (!error) setError('Không thể tải danh sách đơn hàng');
      }

      try {
        const shippersData = await getAllShippers();
        setShippersApi(shippersData as ShipperOut[]);
      } catch (shErr: any) {
        console.error(
          '[ShipmentsView] failed to load shippers',
          shErr?.response?.config?.url ?? '',
          shErr?.response?.status ?? '',
          shErr?.response?.data ?? shErr.message ?? shErr,
        );
        if (!error) setError('Không thể tải danh sách shipper');
      }
    } catch (err) {
      console.error('Error fetching shipments or stats:', err);
      setError('Không thể tải dữ liệu vận đơn: ' + ((err as any)?.message ?? String(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // State for edit functionality
  const [showEditModal, setShowEditModal] = useState(false);
  const [editStatus, setEditStatus] = useState<ShipmentStatus>(ShipmentStatus.PENDING);
  const [editShipperId, setEditShipperId] = useState('');

  const handleViewShipment = async (row: Record<string, unknown>) => {
    const id = (row as any).ShipmentID ?? (row as any).ShipmentId ?? (row as any).id;
    if (!id) return;
    setDetailLoading(true);
    setDetailError(null);
    try {
      const data = await getShipment(String(id));
      setSelectedShipment(data as ShipmentOut);
      setShowDetailModal(true);
    } catch (err: any) {
      console.error('Failed to load shipment detail', err);
      setDetailError('Không thể tải chi tiết vận đơn');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleEditShipment = async (row: Record<string, unknown>) => {
    const id = (row as any).ShipmentID ?? (row as any).ShipmentId ?? (row as any).id;
    if (!id) return;

    try {
      const data = await getShipment(String(id));
      const shipment = data as ShipmentOut;
      setSelectedShipment(shipment);
      setEditStatus((shipment.Status as ShipmentStatus) || ShipmentStatus.PENDING);
      setEditShipperId(shipment.ShipperID || '');
      setShowEditModal(true);
    } catch (err) {
      console.error('Error loading shipment for edit:', err);
      setError('Không thể tải thông tin vận đơn');
    }
  };

  const handleSaveEdit = async () => {
    if (!selectedShipment) return;
    try {
      await updateShipment(String(selectedShipment.ShipmentID), {
        Status: editStatus,
        ShipperID: editShipperId,
      });
      setShowEditModal(false);
      setSelectedShipment(null);
      void fetchAllData(); // Refresh data
    } catch (err) {
      console.error('Error updating shipment:', err);
      setError('Không thể cập nhật vận đơn');
    }
  };

  const filteredShipments = shipments.filter((shipment) => {
    const matchesSearch =
      (shipment.ShipmentID ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (shipment.OrderID ?? '').toLowerCase().includes(searchTerm.toLowerCase());

    const s = (shipment.Status ?? '').toLowerCase();
    const f = statusFilter.toLowerCase();
    const matchesStatus = statusFilter === 'all' || s === f;

    const matchesShipper =
      shipperFilter === 'all' || (shipment.ShipperName ?? '') === shipperFilter;
    return matchesSearch && matchesStatus && matchesShipper;
  });

  // State for orders ready for shipment
  const [readyOrders, setReadyOrders] = useState<OrderOut[]>([]);

  // Function to fetch orders ready for shipment
  const fetchReadyOrders = useCallback(async () => {
    try {
      const data = await getOrdersReadyForShipment();
      console.debug('[ShipmentsView] Orders ready for shipment:', data);
      setReadyOrders(data);
    } catch (err) {
      console.error('[ShipmentsView] Failed to fetch ready orders:', err);
      setError('Không thể tải danh sách đơn hàng chờ vận chuyển');
    }
  }, []);

  // Load ready orders when create modal opens
  useEffect(() => {
    if (showCreateModal) {
      fetchReadyOrders();
    }
  }, [showCreateModal, fetchReadyOrders]);

  // Candidate orders must have Status = "Pending" or "Processing" and a usable OrderID
  const candidateOrders: OrderOut[] = (readyOrders || [])
    .map((o: any) => {
      const orderId = o.OrderID ?? o.OrderId ?? o._id ?? o.id ?? '';
      const status = (o.Status ?? '').toString().trim();
      return { ...o, OrderID: String(orderId), Status: status } as OrderOut;
    })
    .filter((o: OrderOut) => o.OrderID && (o.Status === 'Pending' || o.Status === 'Processing'));

  const columns = [
    { key: 'ShipmentID', label: 'Mã vận đơn' },
    { key: 'OrderID', label: 'Mã đơn hàng' },
    { key: 'ShipperName', label: 'Tên Shipper' },
    { key: 'EstimatedDeliveryDate', label: 'Ngày dự kiến' },
    { key: 'ActualDeliveryDate', label: 'Ngày thực tế' },
    { key: 'Status', label: 'Trạng thái' },
  ];

  const shippers =
    shippersApi.length > 0
      ? shippersApi.map((s: any) => s.fullName ?? s.FullName)
      : adminShippers.map((s) => s.FullName);

  return (
    <div className='p-8 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Quản lý Giao hàng</h1>
          <p className='text-foreground-muted mt-2'>Theo dõi và quản lý các vận đơn</p>
        </div>
        <Button variant='primary' onClick={() => setShowCreateModal(true)}>
          + Tạo vận đơn
        </Button>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4'>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Tổng vận đơn</p>
          <p className='text-2xl font-bold text-foreground mt-2'>{stats.TotalShipments}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Chờ xử lý</p>
          <p className='text-2xl font-bold text-warning mt-2'>{stats.Pending}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đang xử lý</p>
          <p className='text-2xl font-bold text-primary mt-2'>{stats.Processing}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đang giao</p>
          <p className='text-2xl font-bold text-primary mt-2'>{stats.Shipped}</p>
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
            <option value='Pending'>Chờ xử lý</option>
            <option value='Processing'>Đang xử lý</option>
            <option value='Shipped'>Đang giao</option>
            <option value='Delivered'>Đã giao</option>
            <option value='Cancelled'>Đã hủy</option>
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
          {/* <Button variant='primary'>Lọc</Button> */}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className='p-6 bg-surface border border-border rounded'>Đang tải vận đơn...</div>
      ) : error ? (
        <div className='p-6 bg-surface border border-border rounded text-destructive'>{error}</div>
      ) : (
        <Table
          columns={columns}
          data={filteredShipments as unknown as Record<string, unknown>[]}
          onView={(row) => handleViewShipment(row)}
          onEdit={(row) => handleEditShipment(row)}
        />
      )}

      {/* Shipment Detail Modal */}
      {showDetailModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center'>
          <div
            className='absolute inset-0 bg-black/40'
            role='button'
            tabIndex={0}
            aria-label='Close modal'
            onClick={() => {
              setShowDetailModal(false);
              setSelectedShipment(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || e.key === 'Enter') {
                setShowDetailModal(false);
                setSelectedShipment(null);
              }
            }}
          />
          <div className='relative bg-white border border-border rounded-lg p-6 w-full max-w-xl'>
            <h2 className='text-xl font-semibold mb-4'>Chi tiết vận đơn</h2>
            {detailLoading ? (
              <div>Đang tải chi tiết...</div>
            ) : detailError ? (
              <div className='text-destructive'>{detailError}</div>
            ) : selectedShipment ? (
              <div className='grid grid-cols-1 gap-3'>
                <div>
                  <div className='text-sm text-foreground-muted'>Mã vận đơn</div>
                  <div className='font-medium'>{selectedShipment.ShipmentID}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Mã đơn hàng</div>
                  <div className='font-medium'>{selectedShipment.OrderID}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Shipper ID</div>
                  <div className='font-medium'>{selectedShipment.ShipperID}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Mã theo dõi</div>
                  <div className='font-medium'>{selectedShipment.TrackingNumber}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Trạng thái</div>
                  <div className='font-medium'>{selectedShipment.Status}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Ngày gửi</div>
                  <div className='font-medium'>{selectedShipment.ShipmentDate}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Ngày dự kiến giao</div>
                  <div className='font-medium'>{selectedShipment.EstimatedDeliveryDate}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Ngày giao thực tế</div>
                  <div className='font-medium'>{selectedShipment.ActualDeliveryDate ?? '—'}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Tạo lúc</div>
                  <div className='font-medium'>{selectedShipment.CreatedAt}</div>
                </div>
                <div>
                  <div className='text-sm text-foreground-muted'>Cập nhật lúc</div>
                  <div className='font-medium'>{selectedShipment.UpdatedAt}</div>
                </div>

                <div className='flex justify-end gap-2 mt-4'>
                  <Button
                    variant='secondary'
                    onClick={() => {
                      setShowDetailModal(false);
                      setSelectedShipment(null);
                    }}
                  >
                    Đóng
                  </Button>
                </div>
              </div>
            ) : (
              <div>Không có dữ liệu vận đơn.</div>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedShipment && (
        <div className='fixed inset-0 z-50 flex items-center justify-center'>
          <div
            className='absolute inset-0 bg-black/40'
            role='button'
            tabIndex={0}
            aria-label='Close modal'
            onClick={() => {
              setShowEditModal(false);
              setSelectedShipment(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || e.key === 'Enter') {
                setShowEditModal(false);
                setSelectedShipment(null);
              }
            }}
          />
          <div className='relative bg-white border border-border rounded-lg p-6 w-full max-w-md'>
            <h2 className='text-xl font-semibold mb-4'>
              Sửa vận đơn {selectedShipment.ShipmentID}
            </h2>
            <div className='grid grid-cols-1 gap-3'>
              <div className='mb-2'>
                <div className='text-sm text-foreground-muted'>Mã vận đơn (Tracking Number)</div>
                <div className='font-medium mt-1'>{selectedShipment.TrackingNumber || '—'}</div>
              </div>

              <label className='block'>
                <div className='text-sm text-foreground-muted'>Trạng thái</div>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ShipmentStatus)}
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded'
                >
                  <option value='Pending'>Chờ xử lý</option>
                  <option value='Processing'>Đang xử lý</option>
                  <option value='Shipped'>Đang giao</option>
                  <option value='Delivered'>Đã giao</option>
                  <option value='Cancelled'>Đã hủy</option>
                </select>
              </label>

              <label className='block'>
                <div className='text-sm text-foreground-muted'>Shipper</div>
                <select
                  value={editShipperId}
                  onChange={(e) => setEditShipperId(e.target.value)}
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded'
                >
                  <option value=''>-- Chọn shipper --</option>
                  {(shippersApi.length > 0 ? shippersApi : []).map((s: any) => (
                    <option key={s._id ?? s.ShipperID} value={s._id ?? s.ShipperID}>
                      {s.fullName ?? s.FullName}
                    </option>
                  ))}
                </select>
              </label>

              <div className='flex justify-end gap-2 mt-4'>
                <Button
                  variant='secondary'
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedShipment(null);
                  }}
                >
                  Hủy
                </Button>
                <Button variant='primary' onClick={handleSaveEdit}>
                  Lưu
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Shipment Modal */}
      {showCreateModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center'>
          <div
            className='absolute inset-0 bg-black/40'
            role='button'
            tabIndex={0}
            aria-label='Close modal'
            onClick={() => setShowCreateModal(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || e.key === 'Enter') setShowCreateModal(false);
            }}
          />
          <div className='relative bg-white border border-border rounded-lg p-6 w-full max-w-2xl'>
            <h2 className='text-xl font-semibold mb-4'>Tạo vận đơn mới</h2>
            {formError && <div className='text-destructive mb-2'>{formError}</div>}
            <div className='grid grid-cols-1 gap-3'>
              <label className='block'>
                <div className='text-sm text-foreground-muted'>Đơn hàng</div>
                <select
                  value={formOrderId}
                  onChange={(e) => setFormOrderId(e.target.value)}
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded'
                >
                  <option value=''>-- Chọn đơn hàng --</option>
                  {candidateOrders.map((o) => {
                    const id = o.OrderID;
                    return (
                      <option key={id} value={id}>
                        {id}
                      </option>
                    );
                  })}
                </select>
              </label>

              <label className='block'>
                <div className='text-sm text-foreground-muted'>Shipper</div>
                <select
                  value={formShipperId}
                  onChange={(e) => setFormShipperId(e.target.value)}
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded'
                >
                  <option value=''>-- Chọn shipper --</option>
                  {(shippersApi.length > 0 ? shippersApi : []).map((s: any) => (
                    <option key={s._id ?? s.ShipperID} value={s._id ?? s.ShipperID}>
                      {s.fullName ?? s.FullName}
                    </option>
                  ))}
                </select>
              </label>

              <label className='block'>
                <div className='text-sm text-foreground-muted'>Mã vận đơn (Tracking Number)</div>
                <input
                  type='text'
                  value={formTrackingNumber}
                  onChange={(e) => setFormTrackingNumber(e.target.value)}
                  placeholder='GHTK-123456 (optional)'
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded'
                />
              </label>

              <label className='block'>
                <div className='text-sm text-foreground-muted'>Trạng thái</div>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as ShipmentStatus)}
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded'
                >
                  <option value='Pending'>Pending</option>
                  <option value='Processing'>Processing</option>
                  <option value='Shipped'>Shipped</option>
                  <option value='Delivered'>Delivered</option>
                  <option value='Cancelled'>Cancelled</option>
                </select>
              </label>

              <label className='block'>
                <div className='text-sm text-foreground-muted'>Ngày dự kiến giao</div>
                <input
                  type='date'
                  value={formEstimatedDate}
                  onChange={(e) => setFormEstimatedDate(e.target.value)}
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded'
                />
              </label>

              <div className='flex items-center justify-end gap-3 mt-4'>
                <Button variant='secondary' onClick={() => setShowCreateModal(false)}>
                  Hủy
                </Button>
                <Button
                  variant='primary'
                  onClick={async () => {
                    setFormError(null);
                    if (!formOrderId) {
                      setFormError('Vui lòng chọn đơn hàng');
                      return;
                    }
                    if (!formShipperId) {
                      setFormError('Vui lòng chọn shipper');
                      return;
                    }
                    if (creating) return;
                    setCreating(true);
                    try {
                      const payload: ShipmentCreate = {
                        OrderID: formOrderId,
                        ShipperID: formShipperId,
                        TrackingNumber: formTrackingNumber,
                        Status: formStatus,
                        EstimatedDeliveryDate: formEstimatedDate
                          ? `${formEstimatedDate}T00:00:00`
                          : new Date().toISOString(),
                      };
                      await createShipment(payload);
                      // refresh data
                      await fetchAllData();
                      setShowCreateModal(false);
                      // reset form
                      setFormOrderId('');
                      setFormShipperId('');
                      setFormTrackingNumber('');
                      setFormStatus(ShipmentStatus.PENDING);
                      setFormEstimatedDate('');
                    } catch (err) {
                      console.error('Error creating shipment', err);
                      setFormError('Tạo vận đơn thất bại');
                    } finally {
                      setCreating(false);
                    }
                  }}
                >
                  {creating ? 'Đang tạo...' : 'Tạo'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
