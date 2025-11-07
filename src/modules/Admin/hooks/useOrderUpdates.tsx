import { useEffect, useCallback } from 'react';
import { subscribeToDeliveryUpdates } from '~/modules/Shipper/api/shipper.api';

interface DeliveryUpdate {
  trackingNumber: string;
  status: string;
  orderStatus: string;
  updateTime: string;
  updateBy: string;
}

// Hook to listen for order status updates from shipper actions
export function useOrderUpdates(onUpdate: (update: DeliveryUpdate) => void) {
  const handleUpdate = useCallback(
    (data: DeliveryUpdate) => {
      onUpdate(data);
    },
    [onUpdate],
  );

  useEffect(() => {
    // Subscribe to delivery updates using SSE
    const cleanup = subscribeToDeliveryUpdates(handleUpdate);

    // Cleanup subscription on unmount
    return cleanup;
  }, [handleUpdate]);
}
