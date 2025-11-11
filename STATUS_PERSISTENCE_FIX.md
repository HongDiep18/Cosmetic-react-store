# Shipper Portal Status Persistence - Solution Summary

## What's Wrong (Problem)

1. ✗ When shipper clicks "Đã lấy hàng", order status changes in UI
2. ✗ After pressing F5, order reverts to original status
3. ✗ Backend endpoints read from wrong data source

## What's Fixed (Frontend ✅)

### Files Updated:

- `src/modules/Shipper/api/shipper.api.ts` - Now has:
  - `updateOrderStatus()` - Calls `/api/orders/{id}/status` endpoint
  - `mapDeliveryToOrderStatusString()` - Maps enum to "Shipped", "Delivered", etc.
- `src/modules/Shipper/views/DeliveryListView.tsx` - Now has:
  - `handleUpdateStatus()` - Orchestrates status change
  - Calls order update endpoint → refreshes data
  - Shows updated status in correct tab

### Flow (Shipper Portal):

```
User clicks "Đã lấy hàng"
    ↓
handleUpdateStatus(orderId, IN_TRANSIT)
    ↓
updateOrderStatus(orderId, "Shipped")  ← Calls /api/orders/{id}/status
    ↓
Backend updates database + returns new status
    ↓
loadDeliveries() fetches fresh data
    ↓
Order now shows in "Đang giao" tab with status "Shipped"
    ↓
User presses F5
    ↓
loadDeliveries() fetches from backend
    ↓
Order STILL in "Đang giao" tab (because backend has saved status)
```

## What NEEDS Backend Fix (Backend 🔴)

### Critical Issue 1: GET /api/shippers/deliveries

**Problem**: Likely reads from wrong database collection
**Solution**: Must read from `orders` collection, not separate `shipments` table

```python
# ❌ WRONG - reads from shipments
orders = await db.shipments.find()

# ✅ CORRECT - reads from orders
orders = await db.orders.find()
```

### Critical Issue 2: Response Format

**Problem**: Responses don't include current `Status` field from orders
**Solution**: Include and return the actual `Status` value

```python
# Each delivery item must have:
{
    "ShipmentID": "6900b1a0c12e61a29c18dd01",  # Order ID
    "OrderID": "6900b1a0c12e61a29c18dd01",     # Include for frontend
    "Status": "Shipped",                         # ✅ Current status
    "TrackingNumber": "GHTK_10019",
    "CustomerName": "Nguyễn Văn An",
    "UpdatedAt": "2025-11-11T10:30:00"
}
```

### Critical Issue 3: PATCH /api/orders/{order_id}/status

**Problem**: Might not exist or doesn't update correctly
**Solution**: Must persist status change to database

```python
@router.patch("/api/orders/{order_id}/status")
async def update_order_status(order_id: str, data: dict):
    # data = {"Status": "Shipped"}
    # 1. Update database: set Status = "Shipped", UpdatedAt = now
    # 2. Return updated order
    # 3. Make sure Status change is PERSISTED
```

## Status Value Reference

Use EXACTLY these strings from backend:

| Button         | Should Send | Backend Saves | Tab Name    |
| -------------- | ----------- | ------------- | ----------- |
| "Đã lấy hàng"  | "Shipped"   | "Shipped"     | "Đang giao" |
| "Đã giao hàng" | "Delivered" | "Delivered"   | "Đã giao"   |
| "Thất bại"     | "Failed"    | "Failed"      | "Thất bại"  |

## Testing Instructions

### Test 1: Initial Load

```
1. Start backend
2. Load shipper portal
3. Check: Orders show in "Chờ lấy hàng" tab with Status="Processing"
✓ Pass if all orders load with current status
✗ Fail if no orders or wrong status shown
```

### Test 2: Status Change

```
1. Click "Đã lấy hàng" on any order
2. Check: Order moves to "Đang giao" tab
3. Check: Button shows "Đã giao hàng" (not "Đã lấy hàng")
✓ Pass if order in correct tab
✗ Fail if status doesn't change or stays in original tab
```

### Test 3: Persistence (F5 Refresh)

```
1. Complete Test 2
2. Press F5 (refresh page)
3. Check: Order STILL in "Đang giao" tab
4. Check: Status shows "Shipped" when viewing details
✓ Pass if order stays in new status
✗ Fail if order reverts to "Chờ lấy hàng"
```

### Test 4: Admin Update

```
1. Complete Test 3
2. Open Admin Dashboard
3. Check: Order status shows "Shipped"
✓ Pass if admin sees updated status
✗ Fail if admin still sees "Processing"
```

## Files to Check/Update

### Frontend (Already Done ✅)

- ✅ `src/modules/Shipper/api/shipper.api.ts`
- ✅ `src/modules/Shipper/views/DeliveryListView.tsx`
- ✅ `src/types/shipper.ts`

### Backend (YOU MUST DO 🔴)

- ❌ `routes/shippers.py` or `routers/shippers.py`

  - Check GET `/api/shippers/deliveries`
  - Check GET `/api/shippers/deliveries/{id}`
  - Add/Fix PATCH `/api/shippers/deliveries/{id}/status`

- ❌ `routes/orders.py` or `routers/orders.py`

  - Check PATCH `/api/orders/{id}/status` exists
  - Check it updates database correctly
  - Check it returns `Status` field with new value

- ❌ Database Models
  - Check `orders` collection has `Status` field
  - Check `orders` collection has `UpdatedAt` field
  - Check `orders` are being fetched in shipper endpoints

## Quick Checklist

Backend Shipper Router Fix:

- [ ] GET `/api/shippers/deliveries` reads from `orders` collection
- [ ] GET `/api/shippers/deliveries` returns items with `Status` field
- [ ] GET `/api/shippers/deliveries` returns items with `OrderID` field
- [ ] GET `/api/shippers/deliveries/{id}` returns `Status` field
- [ ] PATCH `/api/shippers/deliveries/{id}/status` updates database
- [ ] Updated orders have current `UpdatedAt` timestamp

Orders Endpoint:

- [ ] PATCH `/api/orders/{id}/status` exists
- [ ] PATCH endpoint accepts `{"Status": "..."}` body
- [ ] PATCH endpoint persists to database
- [ ] PATCH endpoint returns updated order with new `Status`

Test Results:

- [ ] Status changes in UI ✓
- [ ] Status persists after F5 ✓
- [ ] Admin sees updated status ✓
- [ ] All 4 test cases pass ✓
