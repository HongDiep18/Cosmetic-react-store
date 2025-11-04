import { DeliveryStatus } from '~/types/shipper';

export const mockDeliveryDetail = {
  id: 'DH001',
  trackingNumber: 'VD001-2024',
  status: DeliveryStatus.PENDING,
  address: '123 Đường Nguyễn Hữu Cảnh, Phú Nhuận, TP.HCM',
  customerName: 'Nguyễn Văn A',
  customerPhone: '0123456789',
  codAmount: 500000,
  items: [
    {
      id: 'SP001',
      name: 'Son Dior',
      quantity: 2,
      price: 250000,
    },
    {
      id: 'SP002',
      name: 'Phấn nước Laneige',
      quantity: 1,
      price: 450000,
    },
  ],
};

export const mockDeliveries = [
  {
    id: 'DH001',
    trackingNumber: 'VD001-2024',
    status: DeliveryStatus.PENDING,
    address: '123 Đường Nguyễn Hữu Cảnh, Phú Nhuận, TP.HCM',
    customerName: 'Nguyễn Văn A',
    customerPhone: '0123456789',
    codAmount: 500000,
    items: [
      {
        id: 'SP001',
        name: 'Son Dior',
        quantity: 2,
        price: 250000,
      },
    ],
  },
  {
    id: 'DH002',
    trackingNumber: 'VD002-2024',
    status: DeliveryStatus.IN_TRANSIT,
    address: '456 Đường Lê Lợi, Quận 1, TP.HCM',
    customerName: 'Trần Thị B',
    customerPhone: '0987654321',
    codAmount: 0,
    items: [],
  },
  {
    id: 'DH003',
    trackingNumber: 'VD003-2024',
    status: DeliveryStatus.PENDING,
    address: '789 Đường Bà Triệu, Hoàn Kiếm, Hà Nội',
    customerName: 'Phạm Minh C',
    customerPhone: '0909123456',
    codAmount: 350000,
    items: [
      {
        id: 'SP003',
        name: 'Kem dưỡng Cetaphil',
        quantity: 1,
        price: 350000,
      },
    ],
  },
];
