import { useEffect, useCallback } from 'react';
import { subscribeToDeliveryUpdates } from '~/modules/Shipper/api/shipper.api';

interface DeliveryUpdate {
  trackingNumber?: string;
  status?: string;
  orderStatus?: string;
  updateTime?: string;
  updateBy?: string;
  orderId?: string;
  [key: string]: any;
}

// Hook to listen for order status updates from shipper actions
// onUpdate callback will be called with the update data when SSE event is received
export function useOrderUpdates(onUpdate?: (update?: DeliveryUpdate) => void | Promise<void>) {
  const handleUpdate = useCallback(
    (data: DeliveryUpdate) => {
      if (onUpdate) {
        onUpdate(data);
      }
    },
    [onUpdate],
  );

  useEffect(() => {
    if (!onUpdate) {
      // If no callback provided, don't subscribe
      return;
    }

    try {
      // Subscribe to delivery updates using SSE
      const cleanup = subscribeToDeliveryUpdates(handleUpdate);

      // Cleanup subscription on unmount
      return cleanup;
    } catch (err) {
      console.warn('Failed to subscribe to delivery updates:', err);
      // SSE might not be available; that's ok - we have polling as fallback
    }
  }, [handleUpdate, onUpdate]);
}
