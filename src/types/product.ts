export interface Product {
  ProductID: string;
  ProductName: string;
  Description: string;
  Price: number;
  OriginalPrice?: number;
  Image: string;
  CategoryID: string;
  CategoryName: string;
  Brand: string;
  Stock: number;
  Rating: number;
  ReviewCount: number;
  IsFeatured?: boolean;
  IsNew?: boolean;
  Status: 'Available' | 'OutOfStock' | 'Discontinued';
  CreatedAt: string;
  UpdatedAt: string;
}

export interface CartItem {
  Product: Product;
  Quantity: number;
}

export interface Review {
  ReviewID: string;
  ProductID: string;
  UserID: string;
  UserName: string;
  Rating: number;
  Comment: string;
  CreatedAt: string;
}

export interface Order {
  OrderID: string;
  UserID: string;
  Items: CartItem[];
  TotalAmount: number;
  ShippingFee: number;
  ShippingAddress: {
    FullName: string;
    Phone: string;
    Address: string;
  };
  PaymentMethod: string;
  Status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  DeliveryStatus: 'preparing' | 'in_transit' | 'delivered';
  CreatedAt: string;
}

export interface User {
  UserID: string;
  AccountID: string;
  Email: string;
  FullName: string;
  Phone: string;
  Address: string;
  Avatar?: string;
}
