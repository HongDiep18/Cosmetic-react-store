# Luồng Quản Lý Giao Hàng (Shipment Management) - Admin Module

## 📋 Tổng Quan

Hệ thống quản lý giao hàng cho phép Admin:

- Xem thống kê vận đơn theo trạng thái
- Tạo vận đơn mới từ đơn hàng chờ xử lý
- Tìm kiếm và lọc vận đơn
- Xem chi tiết từng vận đơn
- Sửa thông tin vận đơn (trạng thái, shipper)

---

## 🏗️ Kiến Trúc Hệ Thống

### 1. **Frontend - React (ShipmentsView.tsx)**

#### Cấu trúc Thành Phần:

```
ShipmentsPage Component
├── State Management
│   ├── Filters (statusFilter, shipperFilter, searchTerm)
│   ├── Data (shipments, orders, shippers, stats)
│   ├── Modals (showCreateModal, showDetailModal, showEditModal)
│   └── Form (form fields for create/edit)
├── Effects (useEffect, useCallback)
├── Handlers (fetch, create, update, view, edit)
└── UI Rendering
    ├── Header + Stats Cards
    ├── Filter Section
    ├── Shipments Table
    └── Modals (Create, View, Edit)
```

---

## 📡 Luồng Dữ Liệu Chi Tiết

### Phase 1: Tải Dữ Liệu Ban Đầu

**Khi trang ShipmentsView tải:**

```
useEffect (fetchAllData)
    ↓
1️⃣ Gọi API getShipmentStats()
    └─→ GET /api/shipments/stats
    └─→ Trả về: { TotalShipments, Pending, Processing, Shipped, Delivered }

2️⃣ Gọi API getAllShipments()
    └─→ GET /api/shipments/list-all
    └─→ Trả về: ShipmentOut[]

3️⃣ Gọi API getAllOrders()
    └─→ GET /api/orders/list-orders
    └─→ Trả về: OrderOut[]

4️⃣ Gọi API getAllShippers()
    └─→ GET /api/shippers/list-shippers
    └─→ Trả về: ShipperOut[]
```

**Xử Lý Lỗi:**

- Mỗi API call độc lập, lỗi ở một API không ảnh hưởng các API khác
- Nếu lỗi, hiển thị message lỗi trong UI
- Có fallback URL (localhost vs relative path)

---

### Phase 2: Hiển Thị Dashboard

**Thống Kê (Stats Cards):**

```
┌─────────────────────────────────────────────────┐
│ Tổng vận đơn │ Chờ xử lý │ Đang xử lý │ ...    │
│  {Total}    │ {Pending} │ {Processing}│        │
└─────────────────────────────────────────────────┘
```

**Bảng Vận Đơn (Table):**

| Mã vận đơn | Mã đơn hàng | Tên Shipper | Ngày dự kiến | Ngày thực tế | Trạng thái |
| ---------- | ----------- | ----------- | ------------ | ------------ | ---------- |
| ShipmentID | OrderID     | ShipperName | EstDate      | ActDate      | Status     |

---

### Phase 3: Tìm Kiếm & Lọc

**Filter Logic:**

```typescript
filteredShipments = shipments.filter((shipment) => {
  // 1. Tìm kiếm theo ShipmentID hoặc OrderID
  matchesSearch = ShipmentID.includes(searchTerm) || OrderID.includes(searchTerm);

  // 2. Lọc theo trạng thái
  matchesStatus = statusFilter === 'all' || shipment.Status === statusFilter;

  // 3. Lọc theo Shipper
  matchesShipper = shipperFilter === 'all' || shipment.ShipperName === shipperFilter;

  return matchesSearch && matchesStatus && matchesShipper;
});
```

---

### Phase 4: Tạo Vận Đơn

**Khi click "Tạo vận đơn":**

```
1️⃣ Mở Create Modal
    ↓
2️⃣ Gọi getOrdersReadyForShipment()
    └─→ GET /api/orders/ready-for-shipment
    └─→ Hiển thị danh sách Orders có Status = Pending/Processing

3️⃣ User chọn:
    • OrderID (bắt buộc)
    • ShipperID (bắt buộc)
    • TrackingNumber (tùy chọn)
    • Status (Pending/Processing/Shipped/Delivered/Cancelled)
    • EstimatedDeliveryDate (ngày dự kiến)

4️⃣ Click "Tạo" → Validate form
    ├─ Nếu không chọn OrderID → Error: "Vui lòng chọn đơn hàng"
    ├─ Nếu không chọn ShipperID → Error: "Vui lòng chọn shipper"
    └─ Nếu valid → Gửi request

5️⃣ Gọi createShipment(payload)
    └─→ POST /api/shipments

    Request Body:
    {
        OrderID: string,
        ShipperID: string,
        TrackingNumber: string,
        Status: 'Pending',
        EstimatedDeliveryDate: datetime
    }

    Response: ShipmentOut (vận đơn mới được tạo)

6️⃣ Sau khi tạo thành công:
    ├─ Gọi fetchAllData() để cập nhật danh sách
    ├─ Đóng modal
    ├─ Reset form
    └─ Hiển thị vận đơn mới trong bảng
```

**Backend (routes.py):**

```python
@router.post("", response_model=ShipmentOut)
async def create_shipment_endpoint(shipment_data: ShipmentCreate):
    # 1. Convert string IDs → PydanticObjectId
    OrderID: PydanticObjectId
    ShipperID: PydanticObjectId

    # 2. Gọi controller create_shipment(data)
    # 3. Insert vào MongoDB
    # 4. Return ShipmentOut
```

---

### Phase 5: Xem Chi Tiết Vận Đơn

**Khi click "View" button:**

```
1️⃣ handleViewShipment(row)
    ├─ Lấy ShipmentID từ row
    └─ Gọi getShipment(id)

2️⃣ GET /api/shipments/{shipmentID}
    └─→ Backend trả về chi tiết vận đơn

3️⃣ Mở Detail Modal với đầy đủ thông tin:
    • Mã vận đơn (ShipmentID)
    • Mã đơn hàng (OrderID)
    • Shipper ID
    • Mã theo dõi (TrackingNumber)
    • Trạng thái (Status)
    • Ngày gửi (ShipmentDate)
    • Ngày dự kiến (EstimatedDeliveryDate)
    • Ngày thực tế (ActualDeliveryDate)
    • Thời gian tạo (CreatedAt)
    • Thời gian cập nhật (UpdatedAt)

4️⃣ User click "Đóng" → Đóng modal
```

---

### Phase 6: Sửa Vận Đơn

**Khi click "Edit" button:**

```
1️⃣ handleEditShipment(row)
    ├─ Lấy ShipmentID từ row
    └─ Gọi getShipment(id)

2️⃣ Mở Edit Modal
    └─ Populate form với dữ liệu hiện tại:
       • TrackingNumber (readonly)
       • Status (editable dropdown)
       • ShipperID (editable dropdown)

3️⃣ User chỉnh sửa:
    ├─ Chọn Status mới
    └─ Chọn Shipper mới

4️⃣ Click "Lưu"
    └─ Gọi updateShipment(id, { Status, ShipperID })

5️⃣ PATCH /api/shipments/{shipmentID}

    Request Body:
    {
        Status: string,
        ShipperID: string
    }

    Response: ShipmentOut (cập nhật)

6️⃣ Sau khi lưu:
    ├─ Gọi fetchAllData() để refresh
    ├─ Đóng modal
    ├─ Hiển thị dữ liệu mới trong bảng
    └─ Cập nhật stats cards
```

---

## 📊 API Endpoints

### Backend (FastAPI)

| Method | Endpoint                         | Mô tả                     | Auth     |
| ------ | -------------------------------- | ------------------------- | -------- |
| GET    | `/api/shipments/stats`           | Lấy thống kê              | ❌       |
| GET    | `/api/shipments/list-all`        | Danh sách tất cả vận đơn  | ❌       |
| GET    | `/api/shipments/{id}`            | Chi tiết vận đơn          | ❌       |
| POST   | `/api/shipments`                 | Tạo vận đơn mới           | ❌       |
| PATCH  | `/api/shipments/{id}`            | Cập nhật vận đơn          | ❌       |
| DELETE | `/api/shipments/{id}`            | Xóa vận đơn               | ✅ Admin |
| GET    | `/api/orders/list-orders`        | Danh sách tất cả đơn hàng | ❌       |
| GET    | `/api/orders/ready-for-shipment` | Đơn hàng sẵn sàng giao    | ❌       |
| GET    | `/api/shippers/list-shippers`    | Danh sách shipper         | ❌       |

---

## 🗄️ Data Models

### Shipment (MongoDB)

```python
{
    _id: ObjectId,                    # ShipmentID
    OrderID: ObjectId,                # Link to Order
    ShipperID: ObjectId,              # Link to Shipper
    TrackingNumber: str,              # e.g., GHTK-123456
    Status: ShipmentStatus,           # Pending, Processing, Shipped, Delivered, Cancelled
    ShipmentDate: datetime,           # Ngày gửi
    EstimatedDeliveryDate: datetime,  # Ngày dự kiến
    ActualDeliveryDate: datetime,     # Ngày thực tế (nullable)
    CreatedAt: datetime,              # Timestamp tạo
    UpdatedAt: datetime               # Timestamp cập nhật
}
```

### ShipmentStatus Enum

```typescript
export enum ShipmentStatus {
  'PENDING' = 'Pending', // Chờ xử lý
  'PROCESSING' = 'Processing', // Đang xử lý
  'SHIPPED' = 'Shipped', // Đang giao
  'DELIVERED' = 'Delivered', // Đã giao
  'CANCELLED' = 'Cancelled', // Đã hủy
}
```

---

## 🔄 State Management (React Hooks)

### Filters & Search

```typescript
const [statusFilter, setStatusFilter] = useState('all');
const [shipperFilter, setShipperFilter] = useState('all');
const [searchTerm, setSearchTerm] = useState('');
```

### Data

```typescript
const [shipments, setShipments] = useState<ShipmentOut[]>([]);
const [orders, setOrders] = useState<OrderOut[]>([]);
const [shippersApi, setShippersApi] = useState<ShipperOut[]>([]);
const [stats, setStats] = useState<ShipmentStatsOut>({...});
```

### Modals & Forms

```typescript
// View Modal
const [selectedShipment, setSelectedShipment] = useState<ShipmentOut | null>(null);
const [showDetailModal, setShowDetailModal] = useState(false);

// Edit Modal
const [showEditModal, setShowEditModal] = useState(false);
const [editStatus, setEditStatus] = useState<ShipmentStatus>(PENDING);
const [editShipperId, setEditShipperId] = useState('');

// Create Modal
const [showCreateModal, setShowCreateModal] = useState(false);
const [formOrderId, setFormOrderId] = useState('');
const [formShipperId, setFormShipperId] = useState('');
const [formTrackingNumber, setFormTrackingNumber] = useState('');
const [formStatus, setFormStatus] = useState<ShipmentStatus>(PENDING);
const [formEstimatedDate, setFormEstimatedDate] = useState('');
```

### Loading & Error

```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [detailLoading, setDetailLoading] = useState(false);
const [creating, setCreating] = useState(false);
```

---

## 🎨 UI Components

### 1. Stats Cards (Thống Kê)

- Hiển thị 5 card: Tổng, Pending, Processing, Shipped, Delivered
- Màu sắc khác nhau cho từng trạng thái
- Auto-update khi dữ liệu thay đổi

### 2. Filter Bar

- Input search (ShipmentID, OrderID)
- Dropdown filter Status
- Dropdown filter Shipper
- Real-time filtering

### 3. Shipments Table

- Hiển thị danh sách vận đơn đã lọc
- Buttons: View, Edit
- Sortable columns (tùy chọn)

### 4. Detail Modal

- Hiển thị toàn bộ thông tin vận đơn
- Read-only fields
- Close button

### 5. Edit Modal

- Form chỉnh sửa trạng thái
- Dropdown chọn Shipper mới
- Save/Cancel buttons

### 6. Create Modal

- Dropdown chọn Order (candidate orders)
- Dropdown chọn Shipper
- Input TrackingNumber
- Dropdown Status
- Date picker EstimatedDate
- Validation trước khi submit
- Create/Cancel buttons

---

## 🔍 Xử Lý Lỗi

### Level: Frontend

```
Lỗi Network/Timeout
    ↓
Try fallback URL
    ↓
Nếu vẫn fail → Hiển thị error message
    ↓
Retry button (manual fetchAllData)
```

### Level: Backend

```
Request validation → 400 Bad Request
Database error → 500 Internal Server Error
Not found → 404 Not Found
ID conversion error → 400 Bad Request (Invalid ID format)
```

### Error Messages (User-friendly)

| Lỗi              | Thông Báo                                          |
| ---------------- | -------------------------------------------------- |
| API fail         | "Không thể tải danh sách vận đơn: [error]"         |
| Form invalid     | "Vui lòng chọn đơn hàng" / "Vui lòng chọn shipper" |
| Create fail      | "Tạo vận đơn thất bại"                             |
| Update fail      | "Không thể cập nhật vận đơn"                       |
| Load detail fail | "Không thể tải chi tiết vận đơn"                   |

---

## 📱 Use Cases

### UC1: Admin xem tổng quan vận đơn

```
1. Admin truy cập Shipments page
2. Hệ thống tải stats + danh sách vận đơn
3. Admin thấy stats cards và bảng vận đơn
4. Có thể filter by status, shipper
5. Có thể search by ID
```

### UC2: Admin tạo vận đơn từ đơn hàng

```
1. Admin click "+ Tạo vận đơn"
2. Modal mở, hiển thị danh sách orders ready for shipment
3. Admin chọn:
   - Order từ dropdown
   - Shipper từ dropdown
   - TrackingNumber (optional)
   - Status mặc định: Pending
   - EstimatedDeliveryDate
4. Click "Tạo"
5. API POST /api/shipments
6. Vận đơn được tạo, danh sách refresh
```

### UC3: Admin xem chi tiết vận đơn

```
1. Admin click View button trên row vận đơn
2. Detail modal mở
3. Hiển thị toàn bộ thông tin (read-only)
4. Admin click "Đóng"
```

### UC4: Admin cập nhật trạng thái vận đơn

```
1. Admin click Edit button trên row vận đơn
2. Edit modal mở, form populate với dữ liệu hiện tại
3. Admin thay đổi:
   - Status (ví dụ: Pending → Processing)
   - ShipperID (đổi shipper)
4. Click "Lưu"
5. API PATCH /api/shipments/{id}
6. Vận đơn cập nhật, danh sách refresh
7. Stats cards update tự động
```

---

## ⚙️ Technical Notes

### Backend Implementation

1. **create_shipment (controller.py)**

   - Tạo object Shipment từ data
   - Insert vào MongoDB
   - Return vận đơn đã tạo

2. **update_shipment (controller.py)**

   - Tìm vận đơn theo ID
   - Cập nhật fields được modify
   - Handle Enum conversion (ShipmentStatus)
   - Save changes

3. **get_all_shipments_with_details (controller.py)**
   - Sử dụng MongoDB aggregation pipeline
   - $lookup: join với shippers collection
   - $project: select fields and convert IDs to string
   - Trả về danh sách vận đơn với tên shipper

### Frontend Features

1. **Fallback URL handling**

   - Thử multiple endpoints
   - Fallback từ absolute URL → relative URL
   - Giúp xử lý misconfiguration

2. **Normalization**

   - Normalize OrderID (check OrderID, OrderId, id, \_id)
   - Normalize Status (trim whitespace)
   - Đảm bảo consistent data format

3. **Candidate Orders Filter**
   - Chỉ lấy orders có Status = 'Pending' hoặc 'Processing'
   - Đảm bảo OrderID không rỗng
   - Tránh tạo vận đơn cho orders không phù hợp

---

## 🚀 Performance Optimization

1. **Lazy Loading**: Data tải khi component mount
2. **Error Isolation**: Lỗi ở một API không làm hỏng toàn bộ
3. **Filtering**: Local filtering trong frontend (không query lại)
4. **State Reset**: Form reset sau khi tạo/update thành công

---

## 🔐 Security Notes

- Comment `require_admin_account` trên một số endpoints (dev environment)
- Production cần uncomment để bảo vệ
- Validation ID format trước khi convert PydanticObjectId

---

## 📝 Summary

Luồng quản lý giao hàng:

```
┌─────────────────────────────────────────────────┐
│     Admin Shipments Management Flow             │
└─────────────────────────────────────────────────┘
            ↓
    ┌───────────────────┐
    │  Load Initial     │
    │  Data             │
    │  (Stats, Shipments│
    │   Orders, Shippers)
    └─────────┬─────────┘
              ↓
    ┌───────────────────┐
    │  Display          │
    │  Dashboard        │
    │  + Table          │
    └─────────┬─────────┘
              ↓
        ┌─────┴─────┐
        ↓           ↓
    ┌──────┐   ┌──────────┐
    │Search│   │ Create   │
    │Filter│   │ Shipment │
    └──┬───┘   └────┬─────┘
       │            ↓
       │         POST API
       │         {Order, Shipper}
       │            ↓
       │         Created
       │            │
       │            ├─→ Refresh Data
       │            │
       ↓            ↓
    ┌────────────────────┐
    │  Updated List      │
    │  with New Shipment │
    └────────┬───────────┘
             ↓
    ┌─────────────────────┐
    │  View/Edit Options  │
    │  for Each Shipment  │
    └────────┬────────────┘
             ├─ View: GET + Modal
             └─ Edit: GET + PATCH + Refresh
```
