// src/api/productDetails.api.ts
import axios from 'axios';
import { ProductDetail } from '~/types/productDetail';


const API_BASE_URL = 'http://127.0.0.1:8000/api/products';

export const getProductDetail = async (id: string): Promise<ProductDetail> => {
  const res = await axios.get(`${API_BASE_URL}/${id}/detail`);
  return res.data;
};
