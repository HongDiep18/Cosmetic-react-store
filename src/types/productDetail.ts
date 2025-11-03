// src/types/productDetail.ts
export interface ProductDetail {
  _id: string;
  ProductName: string;
  Brand: string;
  Description: string;
  Price: number;
  OriginalPrice?: number | null;
  Stock: number;
  ImageUrl?: string;
}
