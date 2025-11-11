# Backend Implementation - Copy & Paste Ready Code

## The Core Problem in Your Backend

Your shipper endpoints (`/api/shippers/deliveries`) are probably not reading from the **orders** collection where the status is actually stored.

---

## Solution: Update Your Shipper Router

Replace the entire shipper router section with this:

```python
# ========================================
# FILE: routes/shipper.py (or similar)
# ========================================

from fastapi import APIRouter, HTTPException, status
from typing import Optional
from datetime import datetime
from bson import ObjectId
from pymongo import DESCENDING

router = APIRouter(prefix="/api/shippers", tags=["shippers"])

# Assuming you have a database connection available
# Import from your db module
from app.database import get_db

# ========================================
# 1. GET /api/shippers/deliveries
# ========================================
@router.get("/deliveries")
async def get_deliveries_list(
    status_filter: Optional[str] = None
):
    """
    ✅ Lấy danh sách vận đơn từ orders collection (NOT shipments)
    - Trả về all orders with their CURRENT status from database
    - Frontend uses this to display deliveries in tabs
    """
    try:
        db = await get_db()

        # Build query
        query = {}
        if status_filter:
            # Map incoming status to database values
            status_map = {
                'pending': 'Processing',
                'processing': 'Processing',
                'in_transit': 'Shipped',
                'shipped': 'Shipped',
                'delivered': 'Delivered',
                'failed': 'Failed',
                'cancelled': 'Failed'
            }
            db_status = status_map.get(status_filter.lower(), status_filter)
            query["Status"] = db_status

        # Query orders collection
        orders_cursor = db.orders.find(query)
        orders = await orders_cursor.to_list(None)

        # Transform to delivery format
        deliveries = []
        for order in orders:
            delivery = {
                # ✅ Use _id as primary identifier
                "ShipmentID": str(order.get("_id")),
                "OrderID": str(order.get("_id")),

                # ✅ Include current status from database
                "Status": order.get("Status", "Processing"),

                # Tracking and customer info
                "TrackingNumber": order.get("TrackingNumber", "N/A"),
                "CustomerName": order.get("CustomerName", "Unknown"),
                "CustomerPhone": order.get("CustomerPhone", ""),
                "ShippingAddress": order.get("ShippingAddress", ""),

                # Money
                "CODAmount": float(order.get("TotalAmount", 0)),

                # Items
                "Items": order.get("Items", []),

                # Metadata
                "UpdatedAt": order.get("UpdatedAt"),
                "CreatedAt": order.get("CreatedAt")
            }
            deliveries.append(delivery)

        return deliveries

    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error loading deliveries: {str(e)}"
        )


# ========================================
# 2. GET /api/shippers/deliveries/{shipment_id}
# ========================================
@router.get("/deliveries/{shipment_id}")
async def get_delivery_details(shipment_id: str):
    """
    ✅ Get full details of ONE order/delivery
    - shipment_id is actually the order MongoDB _id
    - Return all order details including current Status
    """
    try:
        db = await get_db()

        # Find order by _id
        try:
            order_oid = ObjectId(shipment_id)
            order = await db.orders.find_one({"_id": order_oid})
        except Exception:
            # Fallback: try OrderID field if not valid ObjectId
            order = await db.orders.find_one({"OrderID": shipment_id})

        if not order:
            raise HTTPException(
                status_code=404,
                detail=f"Order not found: {shipment_id}"
            )

        # Return full order details
        return {
            "TrackingNumber": order.get("TrackingNumber", "N/A"),
            "ShipmentStatus": order.get("Status", "Processing"),  # ✅ Current status
            "OrderID": str(order.get("_id")),
            "ShippingAddress": order.get("ShippingAddress", ""),
            "TotalAmount": float(order.get("TotalAmount", 0)),
            "OrderStatus": order.get("Status", "Processing"),
            "CustomerName": order.get("CustomerName", ""),
            "CustomerPhone": order.get("CustomerPhone", ""),
            "Items": order.get("Items", []),
            "Notes": order.get("Notes", ""),
            "CreatedAt": order.get("CreatedAt"),
            "UpdatedAt": order.get("UpdatedAt")
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error loading delivery details: {str(e)}"
        )


# ========================================
# 3. PATCH /api/shippers/deliveries/{shipment_id}/status
# ========================================
@router.patch("/deliveries/{shipment_id}/status")
async def update_delivery_status(shipment_id: str, request_data: dict):
    """
    ✅ Update order status in database
    Frontend sends: {"status": "Shipped"}
    Backend updates orders collection + returns updated order
    """
    try:
        db = await get_db()

        # Get new status from request
        new_status = request_data.get("status")
        if not new_status:
            raise HTTPException(
                status_code=400,
                detail="Missing 'status' in request body"
            )

        # Map frontend status to database status
        status_map = {
            'in_transit': 'Shipped',
            'delivered': 'Delivered',
            'failed': 'Failed',
            'pending': 'Processing'
        }

        # Use mapped value or original if not in map
        db_status = status_map.get(new_status.lower(), new_status)

        # Update order in database
        try:
            order_oid = ObjectId(shipment_id)
            updated_order = await db.orders.find_one_and_update(
                {"_id": order_oid},
                {
                    "$set": {
                        "Status": db_status,
                        "UpdatedAt": datetime.utcnow()  # ✅ Update timestamp
                    }
                },
                return_document=True
            )
        except Exception as e:
            # Try by OrderID field
            print(f"⚠️ ObjectId failed, trying OrderID: {e}")
            updated_order = await db.orders.find_one_and_update(
                {"OrderID": shipment_id},
                {
                    "$set": {
                        "Status": db_status,
                        "UpdatedAt": datetime.utcnow()
                    }
                },
                return_document=True
            )

        if not updated_order:
            raise HTTPException(
                status_code=404,
                detail=f"Order not found: {shipment_id}"
            )

        # ✅ Return updated order status
        return {
            "success": True,
            "OrderID": str(updated_order.get("_id")),
            "Status": updated_order.get("Status"),
            "UpdatedAt": updated_order.get("UpdatedAt"),
            "message": f"Order status updated to {db_status}"
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating status: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error updating delivery status: {str(e)}"
        )


# ========================================
# MAKE SURE: These routes are BEFORE any /{shipper_id} routes!
# ========================================
```

---

## Additional: Make Sure Orders Endpoint Works

Your `/api/orders/{order_id}/status` endpoint should look like:

```python
# ========================================
# FILE: routes/orders.py (or similar)
# ========================================

@router.patch("/orders/{order_id}/status")
async def update_order_status(order_id: str, status_data: dict):
    """
    Backend endpoint that shipper portal calls to update order status
    Frontend sends: PATCH /api/orders/{order_id}/status
                    Body: {"Status": "Shipped"}
    """
    try:
        db = await get_db()

        new_status = status_data.get("Status")
        if not new_status:
            raise HTTPException(
                status_code=400,
                detail="Missing 'Status' in request body"
            )

        # Update order
        try:
            oid = ObjectId(order_id)
            order = await db.orders.find_one_and_update(
                {"_id": oid},
                {
                    "$set": {
                        "Status": new_status,
                        "UpdatedAt": datetime.utcnow()
                    }
                },
                return_document=True
            )
        except Exception:
            order = await db.orders.find_one_and_update(
                {"OrderID": order_id},
                {
                    "$set": {
                        "Status": new_status,
                        "UpdatedAt": datetime.utcnow()
                    }
                },
                return_document=True
            )

        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        # ✅ Return updated order - MUST include Status and UpdatedAt
        return {
            "_id": str(order.get("_id")),
            "OrderID": order.get("OrderID"),
            "Status": order.get("Status"),  # ✅ Frontend checks this
            "UpdatedAt": order.get("UpdatedAt"),
            "UserID": order.get("UserID"),
            "ShippingAddress": order.get("ShippingAddress"),
            "TotalAmount": order.get("TotalAmount"),
            "Items": order.get("Items"),
            "CreatedAt": order.get("CreatedAt")
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
```

---

## Key Points

1. ✅ **Read from `orders` collection** - not `shipments` or any other table
2. ✅ **Always include `Status` field** - with current value from database
3. ✅ **Update `UpdatedAt`** - set to `datetime.utcnow()` when status changes
4. ✅ **Return updated status** - so frontend knows change succeeded
5. ✅ **Handle both ObjectId and string IDs** - use try/except for flexibility

## Validation

After updating backend, run these curl commands to test:

```bash
# Test 1: Get all deliveries
curl http://localhost:8000/api/shippers/deliveries

# Test 2: Get specific delivery
curl http://localhost:8000/api/shippers/deliveries/6900b1a0c12e61a29c18dd01

# Test 3: Update status
curl -X PATCH http://localhost:8000/api/shippers/deliveries/6900b1a0c12e61a29c18dd01/status \
  -H "Content-Type: application/json" \
  -d '{"status": "Shipped"}'

# Test 4: Verify status persisted
curl http://localhost:8000/api/orders/6900b1a0c12e61a29c18dd01
```

All responses should include the updated `Status` field.
