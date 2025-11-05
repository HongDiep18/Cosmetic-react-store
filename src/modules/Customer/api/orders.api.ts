import apiClient from '~/lib/axios';
import type { Order } from '~/types/product';
import { getProductById } from '~/modules/Customer/api/products.api';

export async function getMyOrders(): Promise<Order[]> {
  const res = await apiClient.get('/api/orders/get-order');
  // Backend returns list of orders
  return res.data as Order[];
}

// Hydrate mỗi item trong đơn hàng với Product detail để UI hiển thị tên/ảnh
export async function getMyOrdersHydrated() {
  const res = await apiClient.get('/api/orders/get-order');
  const raw = Array.isArray(res.data) ? res.data : [];
  console.log('📦 Raw orders from API:', raw);
  console.log('📦 Raw orders count:', raw.length);

  function asId(v: any): string {
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'object') return v.$oid || v.oid || String(v.id || v._id || '');
    return String(v);
  }
  function asDateISO(v: any): string {
    if (!v) return '';
    const s = typeof v === 'string' ? v : v.$date || v.date || '';
    return s ? new Date(s).toISOString() : '';
  }

  const normalized = raw.map((o: any) => ({
    ...o,
    _id: asId(o._id || o.id),
    UserID: asId(o.UserID),
    CreatedAt: asDateISO(o.CreatedAt),
    UpdatedAt: asDateISO(o.UpdatedAt),
    OrderDate: asDateISO(o.OrderDate),
    Items: Array.isArray(o.Items)
      ? o.Items.map((it: any) => ({
          ProductID: asId(it.ProductID),
          Quantity: it.Quantity,
          Price: it.Price,
        }))
      : [],
  }));
  console.log('🔄 Normalized orders:', normalized);

  const hydrated = await Promise.all(
    normalized.map(async (o: any) => {
      const items = Array.isArray(o.Items) ? o.Items : [];
      console.log(`🔄 Hydrating order ${o._id} with ${items.length} items`);
      const newItems = await Promise.all(
        items.map(async (it: any) => {
          const pid = asId(it.ProductID);
          console.log(`  🔍 Fetching product: ${pid}`);
          try {
            const p = await getProductById(pid);
            console.log(`  ✅ Product found: ${p.ProductName}`);
            return { Product: p, Quantity: it.Quantity };
          } catch (err) {
            console.warn(`  ⚠️ Product ${pid} not found, using fallback`);
            return {
              Product: {
                _id: pid,
                ProductID: pid,
                ProductName: 'Sản phẩm',
                Description: '',
                Price: it.Price,
                Stock: 0,
                Status: 'Active',
                Image: null,
                CategoryID: '',
                CategoryName: null,
                CreatedAt: '',
                UpdatedAt: '',
              },
              Quantity: it.Quantity,
            };
          }
        }),
      );
      return { ...o, Items: newItems };
    }),
  );

  console.log('✅ Hydrated orders:', hydrated);
  return hydrated;
}


