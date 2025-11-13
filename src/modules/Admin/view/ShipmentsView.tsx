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
  const [formStatus, setFormStatus] = useState<ShipmentStatus>(ShipmentStatus.PROCESSING);
  const [formEstimatedDate, setFormEstimatedDate] = useState<string>('');
  const [creating, setCreating] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [orderSearchTerm, setOrderSearchTerm] = useState<string>('');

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
              'raw data:',
              data,
            );
            // Normalize shipments data to ensure ShipperName is included
            const normalized = (Array.isArray(data) ? data : []).map((s: any) => ({
              ShipmentID: s.ShipmentID ?? s._id ?? '',
              OrderID: s.OrderID ?? '',
              ShipperID: s.ShipperID ?? '',
              ShipperName: s.ShipperName || 'N/A',
              TrackingNumber: s.TrackingNumber ?? '',
              Status: s.Status ?? 'Pending',
              ShipmentDate: s.ShipmentDate ?? '',
              EstimatedDeliveryDate: s.EstimatedDeliveryDate ?? '',
              ActualDeliveryDate: s.ActualDeliveryDate ?? null,
              CreatedAt: s.CreatedAt ?? '',
              UpdatedAt: s.UpdatedAt ?? '',
            }));
            console.debug('[ShipmentsView] normalized shipments:', normalized);
            setShipments(normalized as ShipmentOut[]);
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
        console.debug('[ShipmentsView] normalized orders full data:', normalized);
      } catch (oErr: any) {
        console.error(
          '[ShipmentsView] failed to load orders',
          oErr?.response?.config?.url ?? '',
          oErr?.response?.status ?? '',
          oErr?.response?.data ?? oErr.message ?? oErr,
        );
        setError('Không thể tải danh sách đơn hàng');
      }

      try {
        console.debug('[ShipmentsView] Fetching shippers...');
        const shippersData = await getAllShippers();
        console.debug('[ShipmentsView] Raw shippers data:', shippersData);
        console.debug('[ShipmentsView] Raw shippers data type:', typeof shippersData);
        console.debug('[ShipmentsView] Raw shippers data isArray:', Array.isArray(shippersData));

        // Normalize shippers data - handle array or wrapped object
        let normalized: ShipperOut[] = [];
        const dataArray = Array.isArray(shippersData)
          ? shippersData
          : (shippersData as any)?.data && Array.isArray((shippersData as any).data)
          ? (shippersData as any).data
          : [];

        console.debug('[ShipmentsView] Processing dataArray with length:', dataArray.length);

        if (dataArray.length === 0) {
          console.warn('[ShipmentsView] ⚠️ No shippers found in response');
          setShippersApi([]);
        } else {
          normalized = dataArray
            .map((s: any, index: number) => {
              console.debug(`[ShipmentsView] Processing shipper ${index}:`, {
                keys: Object.keys(s),
                _id: s._id,
                id: s.id,
                profile: s.profile,
                email: s.email,
              });

              // Extract ID - backend returns _id as string, fallback to email
              let shipperId: any = null;

              // Backend returns _id as string (from routes.py line 81)
              if (s._id) {
                shipperId = typeof s._id === 'string' ? s._id : String(s._id);
              } else if (s.id) {
                shipperId = typeof s.id === 'string' ? s.id : String(s.id);
              } else if (s.ShipperID) {
                shipperId = String(s.ShipperID);
              } else if (s.AccountID) {
                shipperId = String(s.AccountID);
              } else if (s.email) {
                // Fallback to email if no _id is returned from backend
                shipperId = s.email;
                console.warn(
                  `[ShipmentsView] ⚠️ Shipper ${index} (${s.email}) has no _id field, using email as ID instead`,
                );
              }

              // Convert to string and ensure it's not empty
              const idString = shipperId ? String(shipperId).trim() : '';

              if (!idString) {
                console.warn(
                  `[ShipmentsView] ⚠️ Shipper ${index} has no valid ID! Full object:`,
                  JSON.stringify(s, null, 2),
                );
                return null; // Return null to filter out later
              }

              // Extract fullName from profile object (backend returns profile: {fullName, phone})
              // Backend structure: profile: {fullName: string, phone: string}
              const fullName =
                (s.profile && typeof s.profile === 'object' && s.profile.fullName) ||
                s.fullName ||
                s.FullName ||
                s.name ||
                'Unknown';

              const phone =
                (s.profile && typeof s.profile === 'object' && s.profile.phone) ||
                s.phone ||
                s.Phone ||
                '';

              const normalizedItem = {
                _id: idString,
                fullName: fullName,
                phone: phone,
                CreatedAt: s.createdAt ?? s.CreatedAt ?? '',
                UpdatedAt: s.updatedAt ?? s.UpdatedAt ?? '',
              };

              console.debug(`[ShipmentsView] Normalized shipper ${index}:`, {
                _id: normalizedItem._id,
                fullName: normalizedItem.fullName,
                phone: normalizedItem.phone,
              });
              return normalizedItem;
            })
            .filter((item: any) => item !== null) as ShipperOut[]; // Filter out shippers without valid IDs

          console.debug('[ShipmentsView] Normalized shippers count:', normalized.length);
          console.debug(
            '[ShipmentsView] Normalized shippers IDs:',
            normalized.map((s: any) => s._id),
          );
          setShippersApi(normalized);
        }
      } catch (shErr: any) {
        console.error('[ShipmentsView] Failed to load shippers:', {
          url: shErr?.response?.config?.url ?? 'unknown',
          status: shErr?.response?.status ?? 'unknown',
          statusText: shErr?.response?.statusText ?? 'unknown',
          data: shErr?.response?.data ?? 'no data',
          message: shErr?.message ?? 'unknown error',
          stack: shErr?.stack,
        });

        const errorMessage =
          shErr?.response?.data?.detail ||
          shErr?.response?.data?.message ||
          shErr?.message ||
          'Không thể tải danh sách shipper';
        setError(errorMessage);
        setShippersApi([]); // Set empty array on error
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

      // Normalize status to ensure it matches enum values
      const statusStr = String(shipment.Status || '').trim();
      let normalizedStatus: ShipmentStatus = ShipmentStatus.PENDING;
      if (statusStr === 'Pending' || statusStr === ShipmentStatus.PENDING) {
        normalizedStatus = ShipmentStatus.PENDING;
      } else if (statusStr === 'Processing' || statusStr === ShipmentStatus.PROCESSING) {
        normalizedStatus = ShipmentStatus.PROCESSING;
      } else if (statusStr === 'Shipped' || statusStr === ShipmentStatus.SHIPPED) {
        normalizedStatus = ShipmentStatus.SHIPPED;
      } else if (statusStr === 'Delivered' || statusStr === ShipmentStatus.DELIVERED) {
        normalizedStatus = ShipmentStatus.DELIVERED;
      } else if (statusStr === 'Cancelled' || statusStr === ShipmentStatus.CANCELLED) {
        normalizedStatus = ShipmentStatus.CANCELLED;
      }

      console.log(
        '🔍 Setting editStatus:',
        normalizedStatus,
        'from shipment.Status:',
        shipment.Status,
      );
      setEditStatus(normalizedStatus);
      setEditShipperId(String(shipment.ShipperID || ''));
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
      // Lấy tất cả đơn hàng thay vì dùng ready-for-shipment endpoint
      const allOrders = await getAllOrders();
      console.debug('[ShipmentsView] All orders fetched:', allOrders);

      // Normalize orders data
      const normalizedOrders = (Array.isArray(allOrders) ? allOrders : []).map((o: any) => {
        const orderId = o.OrderID ?? o.OrderId ?? o.id ?? o._id ?? '';
        const status = (o.Status ?? '').toString().trim();
        return {
          ...o,
          OrderID: String(orderId),
          Status: status,
        } as OrderOut;
      });

      console.debug('[ShipmentsView] Normalized orders:', normalizedOrders);

      // Lấy danh sách OrderID đã có shipment để loại bỏ
      const ordersWithShipment = new Set(
        shipments.map((s) => String(s.OrderID ?? '').trim()).filter((id) => id),
      );
      console.debug('[ShipmentsView] Orders with shipment:', Array.from(ordersWithShipment));

      // Filter: chỉ lấy đơn hàng có Status = 'Confirmed' (case-insensitive) và chưa có shipment
      const confirmedOrders = normalizedOrders.filter((o: OrderOut) => {
        const orderId = String(o.OrderID ?? '').trim();
        const status = (o.Status ?? '').toString().trim();
        const isConfirmed = status.toLowerCase() === 'confirmed';
        const hasNoShipment = !ordersWithShipment.has(orderId);

        console.debug(
          `[ShipmentsView] Order ${orderId}: status="${status}", isConfirmed=${isConfirmed}, hasNoShipment=${hasNoShipment}`,
        );

        return orderId && isConfirmed && hasNoShipment;
      });

      console.debug('[ShipmentsView] Confirmed orders ready for shipment:', confirmedOrders);
      setReadyOrders(confirmedOrders);
    } catch (err) {
      console.error('[ShipmentsView] Failed to fetch ready orders:', err);
      setError('Không thể tải danh sách đơn hàng chờ vận chuyển');
      setReadyOrders([]);
    }
  }, [shipments]);

  // Load ready orders when create modal opens
  useEffect(() => {
    if (showCreateModal) {
      fetchReadyOrders();

      // Also ensure shippersApi is loaded
      if (shippersApi.length === 0) {
        console.warn('[ShipmentsView] shippersApi is empty, fetching all data again...');
        void fetchAllData();
      }
    }
  }, [showCreateModal, fetchReadyOrders, fetchAllData, shippersApi.length]);

  // Candidate orders - đã được filter ở fetchReadyOrders
  const candidateOrders: OrderOut[] = readyOrders || [];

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
        <Button
          variant='primary'
          onClick={() => {
            setShowCreateModal(true);
            // Reset form when opening modal
            setFormOrderId('');
            setFormShipperId('');
            setFormTrackingNumber('');
            setFormStatus(ShipmentStatus.PROCESSING);
            setFormEstimatedDate('');
            setOrderSearchTerm('');
            setFormError(null);
            setFormSuccess(null);
          }}
        >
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
                  onChange={(e) => {
                    const selectedValue = e.target.value as ShipmentStatus;
                    console.log('🔍 Edit selected status:', selectedValue);
                    setEditStatus(selectedValue);
                  }}
                  className='w-full mt-1 px-3 py-2 bg-surface-light border border-border rounded focus:outline-none focus:border-primary'
                >
                  <option value={ShipmentStatus.PENDING}>Chờ xử lý</option>
                  <option value={ShipmentStatus.PROCESSING}>Đang xử lý</option>
                  <option value={ShipmentStatus.SHIPPED}>Đang giao</option>
                  <option value={ShipmentStatus.DELIVERED}>Đã giao</option>
                  <option value={ShipmentStatus.CANCELLED}>Đã hủy</option>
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
                  {shippersApi && shippersApi.length > 0 ? (
                    shippersApi.map((s: any) => {
                      const displayName = s.fullName || s.profile?.fullName || 'Unknown';
                      return (
                        <option key={s._id ?? s.ShipperID} value={s._id ?? s.ShipperID}>
                          {displayName}
                        </option>
                      );
                    })
                  ) : (
                    <option disabled>Không có shipper nào</option>
                  )}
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
            onClick={(e) => {
              // Only close when clicking the overlay itself (not children)
              if (e.target === e.currentTarget) setShowCreateModal(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || e.key === 'Enter') setShowCreateModal(false);
            }}
          />
          <div
            className='relative bg-white border border-border rounded-lg p-6 w-full max-w-2xl z-50'
            style={{ pointerEvents: 'auto' }}
          >
            <h2 className='text-xl font-semibold mb-4'>Tạo vận đơn mới</h2>
            {formError && (
              <div className='mb-3 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm'>
                ❌ {formError}
              </div>
            )}
            {formSuccess && (
              <div className='mb-3 p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm'>
                ✅ {formSuccess}
              </div>
            )}
            <div className='grid grid-cols-1 gap-3'>
              <label className='block'>
                <div className='text-sm text-foreground-muted mb-2'>Đơn hàng</div>
                {formOrderId && (
                  <div className='mb-2 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700'>
                    ✓ Đã chọn: <span className='font-semibold'>{formOrderId}</span>
                  </div>
                )}
                <input
                  type='search'
                  placeholder='Tìm kiếm mã đơn hàng...'
                  value={orderSearchTerm}
                  onChange={(e) => setOrderSearchTerm(e.target.value)}
                  className='w-full px-3 py-2 bg-surface-light border border-border rounded mb-2'
                />
                {orderSearchTerm && (
                  <button
                    type='button'
                    onClick={() => setOrderSearchTerm('')}
                    className='mb-2 px-2 py-1 text-xs bg-gray-100 rounded hover:bg-gray-200'
                  >
                    Xóa tìm kiếm
                  </button>
                )}
                <div className='border border-border rounded bg-surface-light max-h-48 overflow-y-auto'>
                  {candidateOrders.length === 0 ? (
                    <div className='p-3 text-sm text-foreground-muted text-center'>
                      Không có đơn hàng nào sẵn sàng
                    </div>
                  ) : (
                    candidateOrders
                      .filter((o) =>
                        String(o.OrderID).toLowerCase().includes(orderSearchTerm.toLowerCase()),
                      )
                      .map((o) => {
                        const id = o.OrderID;
                        const isSelected = formOrderId === id;
                        return (
                          <button
                            key={id}
                            type='button'
                            onClick={() => setFormOrderId(id)}
                            className={`w-full text-left px-3 py-2 border-b border-border last:border-b-0 transition-colors ${
                              isSelected
                                ? 'bg-pink-100 border-l-4 border-l-pink-600 font-semibold text-pink-900'
                                : 'hover:bg-surface-light'
                            }`}
                          >
                            <div className='flex items-center justify-between'>
                              <span>{id}</span>
                              {isSelected && <span className='text-pink-600 text-lg'>✓</span>}
                            </div>
                          </button>
                        );
                      })
                  )}
                </div>
              </label>

              <div className='block'>
                <label
                  htmlFor='shipper-select'
                  className='text-sm text-foreground-muted mb-1 block'
                >
                  Shipper
                </label>
                <select
                  id='shipper-select'
                  value={formShipperId || ''}
                  onChange={(e) => {
                    const selectedValue = String(e.target.value || '').trim();
                    console.log('🔍 onChange triggered');
                    console.log('🔍 Selected value from event:', selectedValue);
                    console.log('🔍 Current formShipperId state:', formShipperId);
                    console.log('🔍 Available shippers:', shippersApi);
                    if (selectedValue && selectedValue !== '') {
                      setFormShipperId(selectedValue);
                      console.log('✅ formShipperId set to:', selectedValue);
                    } else {
                      setFormShipperId('');
                      console.log('⚠️ formShipperId reset to empty');
                    }
                  }}
                  className='w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer text-base'
                >
                  <option value=''>-- Chọn shipper --</option>
                  {shippersApi && shippersApi.length > 0 ? (
                    shippersApi.map((s: any) => {
                      const displayName = s.fullName || s.profile?.fullName || 'Unknown';
                      const shipperId = String(s._id ?? s.ShipperID ?? '').trim();

                      return (
                        <option key={shipperId} value={shipperId}>
                          {displayName}
                        </option>
                      );
                    })
                  ) : (
                    <>
                      <option disabled>Không có shipper nào</option>
                      {console.warn('[ShipmentsView] WARNING: shippersApi is empty or invalid', {
                        length: shippersApi?.length,
                        isArray: Array.isArray(shippersApi),
                        type: typeof shippersApi,
                      })}
                    </>
                  )}
                </select>
                {formShipperId && (
                  <div className='mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-900'>
                    ✓ Đã chọn:{' '}
                    <span className='font-semibold'>
                      {shippersApi.find((s: any) => {
                        const sId = String(s._id ?? s.ShipperID ?? '');
                        return sId === String(formShipperId);
                      })?.fullName || 'Unknown'}
                    </span>
                  </div>
                )}
              </div>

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
                <input
                  type='text'
                  value='Processing'
                  readOnly
                  className='w-full mt-1 px-3 py-2 bg-gray-100 border border-border rounded text-gray-600 cursor-not-allowed'
                />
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
                <Button
                  variant='secondary'
                  onClick={() => {
                    setShowCreateModal(false);
                    // Reset form
                    setFormOrderId('');
                    setFormShipperId('');
                    setFormTrackingNumber('');
                    setFormStatus(ShipmentStatus.PROCESSING);
                    setFormEstimatedDate('');
                    setOrderSearchTerm('');
                    setFormError(null);
                    setFormSuccess(null);
                  }}
                >
                  Hủy
                </Button>
                <Button
                  variant='primary'
                  onClick={async () => {
                    // Validation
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

                      console.log('[ShipmentsView] Creating shipment with payload:', payload);
                      const result = await createShipment(payload);
                      console.log('[ShipmentsView] Shipment created successfully:', result);

                      // Hiển thị thông báo thành công
                      setFormSuccess('Tạo vận đơn thành công!');

                      // Refresh data
                      await fetchAllData();

                      // Đợi 1.5 giây để người dùng thấy thông báo thành công
                      setTimeout(() => {
                        setShowCreateModal(false);
                        // Reset form
                        setFormOrderId('');
                        setFormShipperId('');
                        setFormTrackingNumber('');
                        setFormStatus(ShipmentStatus.PROCESSING);
                        setFormEstimatedDate('');
                        setOrderSearchTerm('');
                        setFormError(null);
                        setFormSuccess(null);
                      }, 1500);
                    } catch (err: any) {
                      console.error('[ShipmentsView] Error creating shipment:', err);
                      const errorMessage =
                        err?.response?.data?.message ||
                        err?.response?.data?.error ||
                        err?.message ||
                        'Tạo vận đơn thất bại. Vui lòng thử lại.';
                      setFormError(errorMessage);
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
