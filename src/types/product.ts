import { ShipmentStatus } from '~/types/shipment';

export interface Product {
  _id?: string;
  ProductID: string;
  ProductName: string;
  Brand?: string | null;
  BrandID?: string | null;
  BrandName?: string | null;
  Description: string;
  Price: number;
  OriginalPrice?: number | null;
  Stock: number;
  Status: string; // Có thể là 'Active', 'Available', 'OutOfStock', 'Discontinued'
  Image: string | null;
  CategoryID: string;
  CategoryName: string | null;
  Rating?: number;
  ReviewCount?: number;
  IsFeatured?: boolean;
  IsNew?: boolean;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface CartItem {
  Product: Product;
  Quantity: number;
}

export interface CartItemLoalStorage {
  _id?: string;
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
  Status: ShipmentStatus;
  DeliveryStatus: ShipmentStatus;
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
