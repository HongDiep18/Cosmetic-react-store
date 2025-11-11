"""
Backend Shipper Router - Updated Implementation
File: routes/shipper.py (or your shipper router file)
"""

from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import Optional
from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/api/shippers", tags=["shippers"])


# Assuming you have a db dependency
async def get_database() -> AsyncIOMotorDatabase:
    # Your database connection logic
    pass


@router.get("/deliveries")
async def get_deliveries_list(
    status: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """
    Lấy danh sách vận đơn từ database ORDERS
    - Fetch từ orders collection (NOT shipments)
    - Return current status của orders
    - Include OrderID để frontend có thể cập nhật
    """
    try:
        # Query orders collection, not shipments
        query = {}
        if status:
            # Map status strings for flexible querying
            status_lower = status.lower()
            query["Status"] = {
                "$in": [status, status.capitalize(), status_lower, status.upper()]
            }

        orders = await db.orders.find(query).to_list(None)

        # Transform to shipper portal format
        deliveries = []
        for order in orders:
            delivery = {
                "ShipmentID": str(order.get("_id")),  # Use MongoDB _id
                "OrderID": str(order.get("OrderID") or order.get("_id")),  # For updates
                "TrackingNumber": order.get("TrackingNumber", "N/A"),
                "CustomerName": order.get("CustomerName", "Unknown"),
                "ShippingAddress": order.get("ShippingAddress", ""),
                "Status": order.get("Status", "Processing"),  # ✅ Current order status
                "CODAmount": order.get("TotalAmount", 0),
                "Items": order.get("Items", []),
                "CustomerPhone": order.get("CustomerPhone", ""),
                "UpdatedAt": order.get("UpdatedAt"),
            }
            deliveries.append(delivery)

        return deliveries

    except Exception as e:
        print(f"❌ Error getting deliveries: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )


@router.get("/deliveries/{shipment_id}")
async def get_delivery_details(
    shipment_id: str, db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Get delivery/order details by ShipmentID (which is actually OrderID/order._id)
    """
    try:
        # Try to find by _id first
        try:
            order_id = ObjectId(shipment_id)
            order = await db.orders.find_one({"_id": order_id})
        except:
            # If not valid ObjectId, try OrderID field
            order = await db.orders.find_one({"OrderID": shipment_id})

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Order not found: {shipment_id}",
            )

        # Return order with all details
        return {
            "TrackingNumber": order.get("TrackingNumber", "N/A"),
            "ShipmentStatus": order.get("Status", "Processing"),  # ✅ Current status
            "OrderID": str(order.get("_id")),
            "ShippingAddress": order.get("ShippingAddress", ""),
            "TotalAmount": order.get("TotalAmount", 0),
            "OrderStatus": order.get("Status", "Processing"),
            "CustomerName": order.get("CustomerName", ""),
            "CustomerPhone": order.get("CustomerPhone", ""),
            "Items": order.get("Items", []),
            "Notes": order.get("Notes", ""),
            "CreatedAt": order.get("CreatedAt"),
            "UpdatedAt": order.get("UpdatedAt"),
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error getting delivery details: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )


@router.patch("/deliveries/{shipment_id}/status")
async def update_delivery_status(
    shipment_id: str,
    status_update: dict,  # {"status": "Shipped"}
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """
    Update delivery status - this updates the ORDER in database
    Frontend sends: {"status": "Shipped"}
    """
    try:
        new_status = status_update.get("status")
        if not new_status:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="status field is required",
            )

        # Try to update by _id first
        try:
            order_id = ObjectId(shipment_id)
            result = await db.orders.find_one_and_update(
                {"_id": order_id},
                {"$set": {"Status": new_status, "UpdatedAt": datetime.utcnow()}},
                return_document=True,
            )
        except:
            # Try by OrderID field
            result = await db.orders.find_one_and_update(
                {"OrderID": shipment_id},
                {"$set": {"Status": new_status, "UpdatedAt": datetime.utcnow()}},
                return_document=True,
            )

        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Order not found: {shipment_id}",
            )

        return {
            "success": True,
            "OrderID": str(result.get("_id")),
            "Status": result.get("Status"),
            "UpdatedAt": result.get("UpdatedAt"),
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating delivery status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )


# Make sure this endpoint is defined BEFORE /{shipper_id} routes
# to avoid path conflicts

"""
Installation Steps:

1. Replace your current shipper router with code above
2. Ensure db parameter is properly injected
3. Test endpoints:
   - GET /api/shippers/deliveries
   - GET /api/shippers/deliveries/{order_id}
   - PATCH /api/shippers/deliveries/{order_id}/status with body {"status": "Shipped"}
4. Verify responses have Status field with proper values
5. Check that UpdatedAt is updated when status changes
"""
