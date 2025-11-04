export enum DeliveryStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  FAILED = 'failed',
}

export interface DeliveryAddress {
  street: string;
  city: string;
  district: string;
  ward: string;
  details?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Payment {
  status: 'pending' | 'completed' | 'failed';
  method: string;
}

export interface Shipment {
  trackingNumber: string;
  status: DeliveryStatus;
}

export interface Delivery {
  id: string;
  trackingNumber: string;
  status: DeliveryStatus;
  address: string;
  customerName: string;
  customerPhone: string;
  codAmount: number;
  items: OrderItem[];
  notes?: string;
  payment?: Payment;
  shipment?: Shipment;
  assignedAt?: Date;
  completedAt?: Date;
}

export interface DeliveryDetailModalProps {
  _deliveryId: string;
  onClose: () => void;
}

export interface DeliveryListProps {
  deliveries: Delivery[];
  onSelectDelivery: (id: string) => void;
}
