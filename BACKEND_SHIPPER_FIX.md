# Backend Shipper Portal Status Fix

## Problem

When the shipper portal loads deliveries, it needs to fetch the **current order status from the orders database**, not just shipment data. Currently, the backend is not syncing with order status changes.

## Solution: Update Backend Router

Your backend router needs to:

1. **Get all orders with their current status**
2. **Link orders to shipments via OrderID**
3. **Return the order status, not just shipment status**

## Backend Changes Required

### 1. Update `GET /api/shippers/deliveries` endpoint

Replace your current endpoint with this:

```python
@router.get("/deliveries", response_model=list[DeliverySummaryOut])
async def get_deliveries_list(
    status: Optional[str] = None,
):
    """
    Lấy danh sách vận đơn từ database orders, liên kết với shipments
    """
    try:
        # Get all orders from database (test mode: không xác thực)
        # Should fetch from orders collection
        orders = await get_all_orders()  # Implement this to fetch from orders DB

        # Map orders to DeliverySummaryOut format
        deliveries = []
        for order in orders:
            # If status param provided, filter by order status
            if status and str(order.get('Status', '')).lower() != status.lower():
                continue

            delivery = DeliverySummaryOut(
                ShipmentID=order.get('OrderID'),  # Use OrderID as ShipmentID
                TrackingNumber=order.get('TrackingNumber', 'N/A'),
                CustomerName=order.get('CustomerName', ''),
                ShippingAddress=order.get('ShippingAddress', ''),
                CODAmount=order.get('TotalAmount', 0),
                Status=order.get('Status', 'Processing'),  # Use current order status
                OrderID=order.get('OrderID'),  # Include OrderID for status updates
                Items=order.get('Items', [])  # Include items
            )
            deliveries.append(delivery)

        return deliveries
    except Exception as e:
        print(f"❌ Error getting deliveries list: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )
```

### 2. Update `GET /api/shippers/deliveries/{shipment_id}` endpoint

```python
@router.get("/deliveries/{shipment_id}", response_model=DeliveryDetailsOut)
async def get_delivery_details_endpoint(
    shipment_id: str,
):
    """
    Get delivery details from orders database
    """
    try:
        # Fetch order by OrderID (shipment_id is actually OrderID)
        order = await get_order_by_id(shipment_id)

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found"
            )

        # Convert order to DeliveryDetailsOut format
        delivery_details = DeliveryDetailsOut(
            TrackingNumber=order.get('TrackingNumber', 'N/A'),
            ShipmentStatus=order.get('Status', 'Processing'),  # Use order status
            OrderID=order.get('_id'),
            ShippingAddress=order.get('ShippingAddress', ''),
            TotalAmount=order.get('TotalAmount', 0),
            OrderStatus=order.get('Status', 'Processing'),
            CustomerName=order.get('CustomerName', ''),
            CustomerPhone=order.get('CustomerPhone', ''),
            Items=order.get('Items', []),
            Notes=order.get('Notes', '')
        )

        return delivery_details
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error getting delivery details: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )
```

### 3. Add PATCH endpoint to update order status

```python
@router.patch("/deliveries/{shipment_id}/status", response_model=dict)
async def update_delivery_status_endpoint(
    shipment_id: str,
    status_update: dict  # {"status": "Delivered"}
):
    """
    Update order status in database
    Maps shipper status to order status
    """
    try:
        status_value = status_update.get('status')

        # Update the order status in database
        updated_order = await update_order_status_by_id(
            order_id=shipment_id,
            new_status=status_value
        )

        if not updated_order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found"
            )

        return {
            "success": True,
            "OrderID": updated_order.get('_id'),
            "Status": updated_order.get('Status'),
            "UpdatedAt": updated_order.get('UpdatedAt')
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating delivery status: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )
```

## Key Points

1. **All shipper endpoints should read/write to orders database**, not a separate shipments table
2. **OrderID is the primary identifier** - use it consistently
3. **Status values must match order status** ("Processing", "Shipped", "Delivered", "Failed")
4. **UpdatedAt timestamp** should be updated whenever status changes
5. **Include OrderID in responses** so frontend can update via `/api/orders/{order_id}/status`

## Database Functions to Implement

```python
async def get_all_orders():
    """Fetch all orders from database"""
    # Replace with your DB call
    pass

async def get_order_by_id(order_id: str):
    """Fetch single order"""
    # Replace with your DB call
    pass

async def update_order_status_by_id(order_id: str, new_status: str):
    """Update order status"""
    # Replace with your DB call
    # Make sure to update UpdatedAt timestamp
    pass
```

## Testing

After backend changes:

1. Load shipper portal - should show all orders with current status
2. Click "Đã lấy hàng" - status changes to "Shipped"
3. Press F5 - order should stay in "Đang giao" tab with status "Shipped"
4. Admin dashboard should see the updated status
