// Types derived from the unified Account schema (gộp accounts, users, shippers, roles)

export interface Profile {
  fullName: string;
  phone: string;
  address?: string | null; // Only for User role
}

export interface Account {
  _id: string; // AccountID (replaces AccountID)
  email: string;
  passwordHash?: string;
  role: string; // "User", "Admin", "Shipper" (replaces RoleID)
  status: string;
  profile: Profile; // Embedded profile (replaces User/ShipperProfile)
  passwordResetToken?: string | null;
  passwordResetExpires?: string | null; // ISO timestamp
  createdAt?: string;
  updatedAt?: string;
  // Additional fields for admin view
  TotalOrders?: number;
  TotalDeliveries?: number;
}

// Legacy types for backward compatibility (deprecated)
export interface User {
  UserID: string; // Use Account._id instead
  AccountID?: string; // Use Account._id instead
  FullName?: string; // Use Account.profile.fullName instead
  Phone?: string; // Use Account.profile.phone instead
  Address?: string; // Use Account.profile.address instead
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface ShipperProfile {
  ShipperID: string; // Use Account._id instead
  AccountID?: string; // Use Account._id instead
  FullName?: string; // Use Account.profile.fullName instead
  Phone?: string; // Use Account.profile.phone instead
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface Category {
  CategoryID: string; // UUID
  CategoryName: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface ProductRecord {
  ProductID: string; // UUID
  ProductName: string;
  Description?: string;
  Price?: number;
  Stock?: number;
  Status?: string;
  Image?: string;
  CategoryID?: string; // UUID
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface ReviewRecord {
  ReviewID: string; // UUID
  UserID?: string; // UUID
  ProductID?: string; // UUID
  Rating?: number;
  Comment?: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface OrderRecord {
  OrderID: string; // UUID
  UserID?: string; // UUID
  ShippingAddress?: string;
  OrderDate?: string; // timestamp
  TotalAmount?: number;
  Status?: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface OrderItemRecord {
  OrderID: string; // UUID
  ProductID: string; // UUID
  Quantity: number;
  Price: number;
}

export interface PaymentRecord {
  PaymentID: string; // UUID
  OrderID?: string; // UUID
  PaymentMethod?: string;
  Amount?: number;
  Status?: string;
  PaymentDate?: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface Shipment {
  ShipmentID: string; // UUID
  OrderID?: string; // UUID
  ShipperID?: string; // UUID
  TrackingNumber?: string;
  Status?: string;
  ShipmentDate?: string | null;
  EstimatedDeliveryDate?: string | null;
  ActualDeliveryDate?: string | null;
  CreatedAt?: string;
  UpdatedAt?: string;
  // additional helpers for UI/mock data
  DistanceKm?: number;
  ShipperName?: string;
  [key: string]: unknown;
}

export interface StatCounts {
  total: number;
  pending?: number;
  processing?: number;
  shipped?: number;
  delivered?: number;
  totalRevenue?: number;
  available?: number;
  lowStock?: number;
  outOfStock?: number;
}

// UI-focused admin types (used by Admin views)
export interface AdminOrder {
  id: string;
  customer: string;
  date: string; // YYYY-MM-DD or display string
  amount: string; // formatted currency
  orderStatus: string;
  paymentStatus: string;
  items: number;
  [key: string]: unknown;
}

export interface AdminProduct {
  id: string;
  name: string;
  category: string;
  price: string; // formatted currency
  stock: number;
  status: string;
  rating: string;
  [key: string]: unknown;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  status?: string;
  joinDate?: string;
  totalOrders?: number;
  [key: string]: unknown;
}

export interface Shipper {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  status?: string;
  joinDate?: string;
  totalDeliveries?: number;
  [key: string]: unknown;
}

// Admin page union used by Sidebar and AdminPage composition
export type AdminPage =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'shipments'
  | 'accounts'
  | 'reviews'
  | 'reports';
