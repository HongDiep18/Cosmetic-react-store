// Mock data
export const deliveries = [
  {
    id: 'DH001',
    address: '123 Đường Nguyễn Hữu Cảnh, Phú Nhuận, TP.HCM',
    customerName: 'Nguyễn Văn A',
    codAmount: 500000,
    phone: '0901234567',
  },
  {
    id: 'DH002',
    address: '456 Đường Lê Lợi, Quận 1, TP.HCM',
    customerName: 'Trần Thị B',
    codAmount: 750000,
    phone: '0912345678',
  },
  {
    id: 'DH003',
    address: '789 Đường Bà Triệu, Hoàn Kiếm, Hà Nội',
    customerName: 'Phạm Minh C',
    codAmount: 350000,
    phone: '0923456789',
  },
  {
    id: 'DH004',
    address: '321 Đường Trần Phú, Hải Châu, Đà Nẵng',
    customerName: 'Võ Thị D',
    codAmount: 600000,
    phone: '0934567890',
  },
];

export const mockDeliveryDetail = {
  id: 'DH001',
  trackingNumber: 'VD001-2024',
  status: 'pending',
  address: '123 Đường Nguyễn Hữu Cảnh, Phú Nhuận, TP.HCM',
  customerName: 'Nguyễn Văn A',
  customerPhone: '0123456789',
  codAmount: 500000,
  items: [
    {
      name: 'Son Dior',
      quantity: 2,
      price: 250000,
    },
    {
      name: 'Phấn nước Laneige',
      quantity: 1,
      price: 450000,
    },
  ],
};
