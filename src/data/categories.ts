// src/data/categories.ts
export interface Category {
  CategoryID: string;
  CategoryName: string;
  Description?: string;
  CreatedAt: string;
  UpdatedAt: string;
}

export const mockCategories: Category[] = [
  {
    CategoryID: '1',
    CategoryName: 'Chăm sóc da',
    Description: 'Các sản phẩm chăm sóc da mặt và cơ thể',
    CreatedAt: '2024-01-01T00:00:00Z',
    UpdatedAt: '2024-01-01T00:00:00Z',
  },
  {
    CategoryID: '2',
    CategoryName: 'Trang điểm',
    Description: 'Các sản phẩm trang điểm cho khuôn mặt',
    CreatedAt: '2024-01-01T00:00:00Z',
    UpdatedAt: '2024-01-01T00:00:00Z',
  },
  {
    CategoryID: '3',
    CategoryName: 'Chăm sóc tóc',
    Description: 'Dầu gội, dầu xả và các sản phẩm chăm sóc tóc',
    CreatedAt: '2024-01-01T00:00:00Z',
    UpdatedAt: '2024-01-01T00:00:00Z',
  },
  {
    CategoryID: '4',
    CategoryName: 'Chăm sóc cơ thể',
    Description: 'Sữa tắm, kem dưỡng thể và các sản phẩm chăm sóc cơ thể',
    CreatedAt: '2024-01-01T00:00:00Z',
    UpdatedAt: '2024-01-01T00:00:00Z',
  },
  {
    CategoryID: '5',
    CategoryName: 'Nước hoa',
    Description: 'Nước hoa nam, nữ và unisex',
    CreatedAt: '2024-01-01T00:00:00Z',
    UpdatedAt: '2024-01-01T00:00:00Z',
  },
];

export const cosmeticBrands = [
  'Innisfree',
  'Laneige',
  'The Ordinary',
  'Neutrogena',
  'Fenty Beauty',
  'Cosrx',
  'Maybelline',
  'Olay',
  'Vaseline',
  'NARS',
  "L'Oreal",
  'Maybelline',
  'Revlon',
  'MAC',
  'Clinique',
  'Estée Lauder',
  'Chanel',
  'Dior',
  'Yves Saint Laurent',
  'Tom Ford',
];
