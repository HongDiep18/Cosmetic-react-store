import apiClient from '~/lib/axios';
import type { Product, CategoryEmbedded, BrandEmbedded } from '~/types/product';

type RawProduct = Record<string, any>;

// Normalize any backend product shape into our frontend `Product` shape.
// This accepts fields like `_id`, `ProductID`, `id`, `productId`, `ProductId`.
function normalizeProduct(raw: RawProduct): Product {
  const resolvedId = raw._id || raw.id || raw.ProductID || raw.productId || raw.ProductId || null;

  // Normalize category
  let category: CategoryEmbedded | undefined;
  if (raw.category) {
    category = {
      categoryId: raw.category.categoryId || raw.category.categoryID || '',
      name: raw.category.name || '',
    };
  } else if (raw.CategoryID || raw.CategoryName) {
    // Legacy format
    category = {
      categoryId: raw.CategoryID || '',
      name: raw.CategoryName || '',
    };
  }

  // Normalize brand
  let brand: BrandEmbedded | null | undefined;
  if (raw.brand) {
    brand = {
      brandId: raw.brand.brandId || raw.brand.brandID || '',
      name: raw.brand.name || '',
    };
  } else if (raw.BrandID || raw.BrandName || raw.Brand) {
    // Legacy format
    brand = {
      brandId: raw.BrandID || '',
      name: raw.BrandName || raw.Brand || '',
    };
  }

  // Normalize all fields - prefer new format, fallback to legacy
  const normalized: Product = {
    _id: raw._id ?? resolvedId ?? undefined,
    id: raw.id ?? resolvedId ?? undefined,
    productName: raw.productName || raw.ProductName || '',
    description: raw.description || raw.Description || '',
    price: raw.price ?? raw.Price ?? 0,
    originalPrice: raw.originalPrice ?? raw.OriginalPrice ?? null,
    stock: raw.stock ?? raw.Stock ?? 0,
    status: raw.status || raw.Status || 'available',
    image: raw.image || raw.Image || null,
    category: category || { categoryId: '', name: '' },
    brand: brand || null,
    rating: raw.rating ?? raw.Rating ?? 0,
    reviewCount: raw.reviewCount ?? raw.ReviewCount ?? 0,
    isFeatured: raw.isFeatured ?? raw.IsFeatured ?? false,
    isNew: raw.isNew ?? raw.IsNew ?? false,
    createdAt: raw.createdAt || raw.CreatedAt,
    updatedAt: raw.updatedAt || raw.UpdatedAt,
    // Legacy fields for backward compatibility
    ProductID: resolvedId ?? '',
    ProductName: raw.productName || raw.ProductName || '',
    Brand: brand?.name || raw.Brand || null,
    BrandID: brand?.brandId || raw.BrandID || null,
    BrandName: brand?.name || raw.BrandName || null,
    Description: raw.description || raw.Description || '',
    Price: raw.price ?? raw.Price ?? 0,
    OriginalPrice: raw.originalPrice ?? raw.OriginalPrice ?? null,
    Stock: raw.stock ?? raw.Stock ?? 0,
    Status: raw.status || raw.Status || 'available',
    Image: raw.image || raw.Image || null,
    CategoryID: category?.categoryId || raw.CategoryID || '',
    CategoryName: category?.name || raw.CategoryName || null,
    Rating: raw.rating ?? raw.Rating ?? 0,
    ReviewCount: raw.reviewCount ?? raw.ReviewCount ?? 0,
    IsFeatured: raw.isFeatured ?? raw.IsFeatured ?? false,
    IsNew: raw.isNew ?? raw.IsNew ?? false,
    CreatedAt: raw.createdAt || raw.CreatedAt,
    UpdatedAt: raw.updatedAt || raw.UpdatedAt,
  };

  return normalized;
}

export async function getProducts(): Promise<Product[]> {
  try {
    console.log('🔄 Fetching products from API...');

    // Fetch trang đầu với limit=100 để lấy metadata
    // Thử cả với và không có trailing slash
    let firstPage;
    try {
      firstPage = await apiClient.get('/api/products?limit=100&page=1');
    } catch (error: any) {
      // Nếu 404, thử với trailing slash
      if (error?.response?.status === 404) {
        console.log('🔄 Retrying with trailing slash...');
        firstPage = await apiClient.get('/api/products/?limit=100&page=1');
      } else {
        throw error;
      }
    }
    const response = firstPage.data;

    console.log('✅ API Response received:', {
      hasData: !!response?.data,
      dataLength: response?.data?.length,
      total: response?.total,
      totalPages: response?.totalPages,
    });

    // Xử lý response: có thể là object { data: [] } hoặc array trực tiếp
    let productList: Product[] = [];
    let totalPages = 1;

    if (Array.isArray(response)) {
      // Fallback: nếu backend chưa update, response là array
      console.log('📦 Response is array, using directly');
      productList = (response as RawProduct[]).map(normalizeProduct);
      return productList;
    } else if (response?.data && Array.isArray(response.data)) {
      // Format mới: { data: [], total, page, limit, totalPages }
      console.log('📦 Response format:', response);
      productList = (response.data as RawProduct[]).map(normalizeProduct);
      console.log('🔍 First product after transform:', productList[0]);
      totalPages = response.totalPages || 1;
      console.log(`📄 Total pages: ${totalPages}, Current products: ${productList.length}`);
    } else if (response?.items && Array.isArray(response.items)) {
      // Format khác: { items: [] }
      console.log('📦 Response format: { items }');
      productList = (response.items as RawProduct[]).map(normalizeProduct);
      totalPages = response.totalPages || 1;
    } else {
      console.warn('⚠️ Unexpected products payload shape:', response);
      return [];
    }

    // Nếu có nhiều trang, fetch tất cả các trang còn lại
    if (totalPages > 1) {
      console.log(`📚 Fetching additional pages (2-${totalPages})...`);
      const additionalRequests = [];
      for (let p = 2; p <= totalPages; p++) {
        // Sử dụng cùng format như request đầu tiên (có thể có hoặc không có trailing slash)
        const endpoint = firstPage.config.url?.includes('/api/products/')
          ? `/api/products/?limit=100&page=${p}`
          : `/api/products?limit=100&page=${p}`;
        additionalRequests.push(apiClient.get(endpoint));
      }
      const additionalResponses = await Promise.all(additionalRequests);

      additionalResponses.forEach((resp) => {
        const respData = resp.data;
        if (Array.isArray(respData)) {
          productList.push(...(respData as RawProduct[]).map(normalizeProduct));
        } else if (respData?.data && Array.isArray(respData.data)) {
          productList.push(...(respData.data as RawProduct[]).map(normalizeProduct));
        } else if (respData?.items && Array.isArray(respData.items)) {
          productList.push(...(respData.items as RawProduct[]).map(normalizeProduct));
        }
      });

      console.log(`✅ All pages loaded. Total products: ${productList.length}`);
    } else {
      console.log(`✅ Single page loaded. Total products: ${productList.length}`);
    }

    // Remove any items that still don't have a usable ID to avoid navigation failures
    productList = productList.filter((p) => !!(p.ProductID || (p as any)._id));
    return productList;
  } catch (error: any) {
    console.error('❌ Error fetching products:', error);
    console.error('Error details:', {
      message: error?.message,
      response: error?.response?.data,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      url: error?.config?.url || error?.config?.baseURL + error?.config?.url,
      baseURL: error?.config?.baseURL,
    });

    // Nếu là 404, có thể server chưa chạy hoặc route chưa được đăng ký
    if (error?.response?.status === 404) {
      console.error('💡 Tip: Kiểm tra xem API server có đang chạy không tại http://localhost:8000');
      console.error('💡 Tip: Thử truy cập http://localhost:8000/api/products/test để kiểm tra');
    }

    return [];
  }
}

export async function getProductById(id: string): Promise<Product> {
  try {
    console.log('🔄 Fetching product details for:', id);
    const { data } = await apiClient.get<RawProduct>(`/api/products/${id}`);
    console.log('✅ Product details received (raw):', data);
    return normalizeProduct(data);
  } catch (error: any) {
    console.error('❌ Error fetching product details:', error);
    throw error;
  }
}

export async function updateProductStock(productId: string, newStock: number) {
  try {
    const res = await apiClient.put(`/api/products/${productId}/stock`, {
      quantity: newStock,
    });
    console.log(`✅ Updated stock for ${productId}: ${newStock}`);
    return res.data;
  } catch (error: any) {
    console.error(`❌ Error updating stock for ${productId}:`, error);
    throw error;
  }
}
