"""
FastAPI example: Order status update endpoint with SSE broadcast (realtime).

This is an OPTIONAL upgrade to the polling-based sync.
- Polling: 15s delay, always works
- SSE: <1s delay, requires backend implementation

Usage:
  - Integrate this endpoint into your existing backend app
  - When PATCH /api/orders/{id}/status is called, broadcast event to connected clients
  - Connected clients via EventSource('/api/shippers/deliveries/updates') will auto-refetch

Key components:
  1. `/api/orders/{order_id}/status` (PATCH) — update order + broadcast
  2. `/api/shippers/deliveries/updates` (GET) — SSE stream for clients
  3. `broadcast_delivery_update()` — helper to push update to all listeners
"""

import asyncio
import json
from typing import List, Optional
from datetime import datetime
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from bson import ObjectId

# Connection setup
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "cosmetics"

client = Optional[AsyncIOMotorClient] = None
db: Optional[AsyncIOMotorDatabase] = None

# Global list of SSE client queues
# Each connected EventSource gets a queue; we push updates to all queues
delivery_update_queues: List[asyncio.Queue] = []


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    global client, db
    # Startup
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    print(f"✅ Connected to MongoDB: {MONGO_URI}/{DB_NAME}")

    yield

    # Shutdown
    if client:
        client.close()
        print("❌ MongoDB connection closed")


app = FastAPI(title="Order Status Sync (with SSE)", lifespan=lifespan)


class StatusUpdateRequest(BaseModel):
    Status: str


class StatusUpdateResponse(BaseModel):
    _id: str
    OrderID: Optional[str] = None
    Status: str
    UpdatedAt: str
    message: str = "Status updated successfully"


async def broadcast_delivery_update(update_data: dict):
    """
    Broadcast an update to all connected SSE clients.

    Args:
        update_data: Dict with keys like orderId, status, updateTime, updateBy
    """
    disconnected = []
    for i, queue in enumerate(delivery_update_queues):
        try:
            await queue.put(update_data)
        except Exception as e:
            print(f"⚠️ Failed to broadcast to queue {i}: {e}")
            disconnected.append(i)

    # Clean up disconnected queues
    for i in reversed(disconnected):
        if i < len(delivery_update_queues):
            delivery_update_queues.pop(i)

    if disconnected:
        print(f"🧹 Cleaned up {len(disconnected)} disconnected SSE client(s)")


@app.patch("/api/orders/{order_id}/status")
async def update_order_status(order_id: str, req: StatusUpdateRequest = Body(...)):
    """
    Update order status and broadcast to all listening clients.

    Endpoint: PATCH /api/orders/{order_id}/status
    Body: { "Status": "Shipped" | "Delivered" | "Failed" | ... }

    Response: { _id, OrderID, Status, UpdatedAt, message }
    """
    if not db:
        raise HTTPException(status_code=500, detail="Database not connected")

    try:
        # Validate ObjectId
        try:
            order_oid = ObjectId(order_id)
        except Exception:
            raise HTTPException(
                status_code=400, detail=f"Invalid order ID format: {order_id}"
            )

        # Update order in DB
        orders_coll = db["orders"]
        updated = await orders_coll.find_one_and_update(
            {"_id": order_oid},
            {
                "$set": {
                    "Status": req.Status,
                    "UpdatedAt": datetime.utcnow(),
                }
            },
            return_document=True,
        )

        if not updated:
            raise HTTPException(status_code=404, detail=f"Order {order_id} not found")

        # Prepare broadcast data
        update_event = {
            "orderId": str(updated.get("_id")),
            "orderID": str(updated.get("_id")),  # alternate key
            "status": req.Status,
            "updateTime": updated.get("UpdatedAt", datetime.utcnow()).isoformat(),
            "updateBy": "admin",  # or "shipper" if called from shipper
            "message": f"Order {order_id} status changed to {req.Status}",
        }

        # Broadcast to all connected clients (async, don't block response)
        asyncio.create_task(broadcast_delivery_update(update_event))

        return StatusUpdateResponse(
            _id=str(updated.get("_id")),
            OrderID=updated.get("OrderID"),
            Status=updated.get("Status"),
            UpdatedAt=updated.get("UpdatedAt", datetime.utcnow()).isoformat(),
            message="Status updated and broadcasted successfully",
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating order status: {e}")
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@app.get("/api/shippers/deliveries/updates")
async def delivery_updates_sse():
    """
    Server-Sent Events (SSE) endpoint.

    Frontend connects via:
      const eventSource = new EventSource('/api/shippers/deliveries/updates');
      eventSource.onmessage = (e) => {
        const data = JSON.parse(e.data);
        console.log('Order updated:', data);
        // Auto-refetch orders
      };

    Response: text/event-stream
      data: {...json...}

    """
    from starlette.responses import StreamingResponse

    queue: asyncio.Queue = asyncio.Queue()
    delivery_update_queues.append(queue)

    print(f"📡 SSE client connected. Total clients: {len(delivery_update_queues)}")

    async def event_generator():
        try:
            while True:
                # Wait for next update
                update_data = await queue.get()

                # Format as SSE
                data_json = json.dumps(update_data)
                yield f"data: {data_json}\n\n"

        except asyncio.CancelledError:
            print("📡 SSE client disconnected (cancelled)")
        except Exception as e:
            print(f"❌ SSE error: {e}")
        finally:
            # Remove queue from list on disconnect
            if queue in delivery_update_queues:
                delivery_update_queues.remove(queue)
            print(
                f"📡 SSE client disconnected. Remaining clients: {len(delivery_update_queues)}"
            )

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@app.get("/api/health")
async def health():
    """Simple health check."""
    return {"status": "ok", "sse_clients": len(delivery_update_queues)}


# Example: also broadcast from shipper endpoint
@app.patch("/api/shippers/deliveries/{delivery_id}/status")
async def update_shipper_delivery_status(
    delivery_id: str, req: StatusUpdateRequest = Body(...)
):
    """
    Shipper updates delivery status.
    This also broadcasts to admin clients.

    Endpoint: PATCH /api/shippers/deliveries/{delivery_id}/status
    Body: { "Status": "Shipped" | "Delivered" | ... }
    """
    if not db:
        raise HTTPException(status_code=500, detail="Database not connected")

    try:
        # Convert delivery_id to OrderID if needed (or use as-is)
        # In this example, delivery_id IS the order ID
        order_oid = ObjectId(delivery_id)

        orders_coll = db["orders"]
        updated = await orders_coll.find_one_and_update(
            {"_id": order_oid},
            {
                "$set": {
                    "Status": req.Status,
                    "UpdatedAt": datetime.utcnow(),
                }
            },
            return_document=True,
        )

        if not updated:
            raise HTTPException(
                status_code=404, detail=f"Delivery {delivery_id} not found"
            )

        # Broadcast to all (admin and shipper) clients
        update_event = {
            "orderId": str(updated.get("_id")),
            "status": req.Status,
            "updateTime": updated.get("UpdatedAt", datetime.utcnow()).isoformat(),
            "updateBy": "shipper",
            "trackingNumber": updated.get("TrackingNumber", ""),
        }

        asyncio.create_task(broadcast_delivery_update(update_event))

        return {
            "_id": str(updated.get("_id")),
            "Status": updated.get("Status"),
            "UpdatedAt": updated.get("UpdatedAt", datetime.utcnow()).isoformat(),
            "message": "Delivery status updated and broadcasted",
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error updating delivery status: {e}")
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
