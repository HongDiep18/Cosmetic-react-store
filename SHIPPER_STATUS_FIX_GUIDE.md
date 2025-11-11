# Shipper Portal Status Update - Complete Fix Guide

## Problem Summary

When shipper updates order status (e.g., "Đã lấy hàng"), the frontend changes show it, but after F5 reload the order reverts to original status. This happens because:

1. **Frontend is updating the wrong endpoint** - needs to use `/api/orders/{order_id}/status`
2. **Backend shipper endpoint reads from wrong source** - should read from orders DB, not separate shipments
3. **Status isn't persisted** - backend needs to actually update and persist the status

## Frontend Architecture ✅ (Already Fixed)

### Flow:

```
Shipper Portal Click "Đã lấy hàng"
    ↓
handleUpdateStatus(deliveryId, IN_TRANSIT)
    ↓
mapDeliveryToOrderStatusString(status) → "Shipped"
    ↓
updateOrderStatus(orderId, "Shipped")
    ↓
PATCH /api/orders/{order_id}/status
Body: {"Status": "Shipped"}
    ↓
Backend updates order in database
Backend returns: {Status: "Shipped", UpdatedAt: "2025-11-11T..."}
    ↓
UI updates locally (optimistic)
    ↓
loadDeliveries(newStatus) - Fetches fresh data from backend
```

### Key Frontend Functions (in `shipper.api.ts`):

```typescript
// 1. Map DeliveryStatus enum to order status string
export const mapDeliveryToOrderStatusString = (status: DeliveryStatus): string => {
  case DeliveryStatus.IN_TRANSIT: return 'Shipped';     // Đang giao
  case DeliveryStatus.DELIVERED: return 'Delivered';    // Đã giao
  case DeliveryStatus.FAILED: return 'Failed';          // Thất bại
  // ...
};

// 2. Call orders API, NOT shipper API
export const updateOrderStatus = async (orderId: string, statusString: string) => {
  const response = await axios.patch(`/api/orders/${orderId}/status`, { Status: statusString });
  return response.data;  // Returns: { Status: "Shipped", UpdatedAt: "..." }
};

// 3. Fetch fresh deliveries to reflect new status
export const getDeliveries = async (): Promise<any[]> => {
  const response = await axios.get(`/api/shippers/deliveries`);
  // Should now return orders with updated status
};
```

## Backend Requirements 🔴 (MUST FIX)

### Issue 1: getDeliveries Endpoint

**Current**: Returns shipment data which might not sync with order status changes
**Fix**: Return data from **orders database** instead

```python
# BEFORE (wrong):
@router.get("/deliveries")
async def get_deliveries_list():
    shipments = await get_shipments()  # ❌ Wrong DB source
    return shipments

# AFTER (correct):
@router.get("/deliveries")
async def get_deliveries_list():
    orders = await get_all_orders()  # ✅ Read from orders DB
    # Map orders to delivery format with current Status field
    deliveries = []
    for order in orders:
        delivery = {
            "ShipmentID": order["OrderID"],
            "TrackingNumber": order.get("TrackingNumber", "N/A"),
            "Status": order.get("Status"),  # ✅ Current order status
            "CustomerName": order["CustomerName"],
            "ShippingAddress": order["ShippingAddress"],
            "CODAmount": order.get("TotalAmount", 0),
            "OrderID": order["OrderID"],  # ✅ Include for updates
            "Items": order.get("Items", [])
        }
        deliveries.append(delivery)
    return deliveries
```

### Issue 2: Orders API Response Format

**Currently returns**:

```json
{
  "_id": "6900a0498008724fc8a21a10",
  "OrderID": "6900a0498008724fc8a21a10",
  "Status": "Delivered",
  "UpdatedAt": "2025-11-06T08:01:46.235000"
}
```

**Ensure**:

- ✅ `Status` field exists and matches one of: `"Processing"`, `"Shipped"`, `"Delivered"`, `"Failed"`
- ✅ `UpdatedAt` timestamp is current when status changes
- ✅ `OrderID` always present for tracking

### Issue 3: Update Order Status Endpoint

Make sure `/api/orders/{order_id}/status` endpoint:

```python
@router.patch("/orders/{order_id}/status")
async def update_order_status(order_id: str, status_data: dict):
    """
    Body: {"Status": "Shipped"}

    Must:
    1. Find order by _id or OrderID
    2. Update Status field to new value
    3. Update UpdatedAt to current timestamp
    4. Return updated order with new Status
    """
    order = await db.orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404)

    result = await db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {
            "$set": {
                "Status": status_data["Status"],  # e.g., "Shipped"
                "UpdatedAt": datetime.utcnow()
            }
        }
    )

    # Return updated order
    updated = await db.orders.find_one({"_id": ObjectId(order_id)})
    return updated
```

## Status Mapping Reference

| Frontend Action | DeliveryStatus Enum | Order Status String | Tab Name     |
| --------------- | ------------------- | ------------------- | ------------ |
| "Đã lấy hàng"   | `IN_TRANSIT`        | `"Shipped"`         | Đang giao    |
| "Đã giao hàng"  | `DELIVERED`         | `"Delivered"`       | Đã giao      |
| "Thất bại"      | `FAILED`            | `"Failed"`          | Thất bại     |
| Initial state   | `PENDING`           | `"Processing"`      | Chờ lấy hàng |

## Testing Checklist

- [ ] Click "Đã lấy hàng" button
- [ ] Verify order moves to "Đang giao" tab
- [ ] Press F5 refresh
- [ ] Order still shows in "Đang giao" tab
- [ ] UpdatedAt timestamp is recent
- [ ] Admin dashboard shows updated status
- [ ] Click "Đã giao hàng" button
- [ ] Order moves to "Đã giao" tab
- [ ] F5 refresh - order stays in "Đã giao"

## Files Changed

### Frontend ✅

- `src/modules/Shipper/views/DeliveryListView.tsx` - Status update handlers
- `src/modules/Shipper/api/shipper.api.ts` - API functions
- `src/types/shipper.ts` - Type definitions

### Backend 🔴 (YOUR TASK)

- Shipper routes - `/api/shippers/deliveries` endpoint
- Orders routes - `/api/orders/{order_id}/status` endpoint
- Database queries - ensure Status field is persistent and current
