import { useEffect, useState } from 'react';
import { Modal, message, Pagination, Button as AntButton } from 'antd';
import { EditOutlined, EyeOutlined, StopOutlined } from '@ant-design/icons';
import apiClient from '~/lib/axios';
import Input from '../shared/Input';
import Button from '../shared/Button';
import Table from '../shared/Table';
import ProductForm from '../Products/InlineProductForm';
import type { AdminProduct } from '~/types/admin';
import type { Category } from '~/types/admin';

export default function AdminProductsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [viewingProduct, setViewingProduct] = useState<AdminProduct | null>(null);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleAdd = () => {
    setModalMode('add');
    setEditingProduct(null);
    setIsModalVisible(true);
  };

  const handleView = (product: AdminProduct) => {
    setViewingProduct(product);
    setIsViewModalVisible(true);
  };

  const handleEdit = (product: AdminProduct) => {
    // Tìm product gốc từ allProductsRaw để lấy đầy đủ dữ liệu
    // Thử nhiều cách so sánh để tìm đúng product
    const rawProduct = allProductsRaw.find(
      (p: any) =>
        String(p.ProductID || '') === String(product.id) ||
        String(p._id || '') === String(product.id) ||
        String(p.id || '') === String(product.id),
    );

    if (rawProduct) {
      // Map từ raw product sang format mà form cần
      const formData = {
        id: String(rawProduct.ProductID || rawProduct._id || rawProduct.id),
        ProductName: rawProduct.ProductName || rawProduct.name || '',
        CategoryID: rawProduct.CategoryID || rawProduct.categoryId || '',
        Price: Number(rawProduct.Price || rawProduct.price || 0),
        Stock: Number(rawProduct.Stock || rawProduct.stock || rawProduct.quantity || 0),
        Description: rawProduct.Description || rawProduct.description || '',
        ImageURL:
          rawProduct.Image || rawProduct.ImageURL || rawProduct.image || rawProduct.imageUrl || '',
        Status: rawProduct.Status || rawProduct.status || 'Available',
      };
      setEditingProduct(formData as any);
    } else {
      // Fallback: nếu không tìm thấy, map từ AdminProduct
      const formData = {
        id: product.id,
        ProductName: product.name || '',
        Price: parseFloat(product.price?.replace(/[₫,]/g, '') || '0'),
        Stock: product.stock || 0,
        Description: '',
        ImageURL: '',
      };
      setEditingProduct(formData as any);
    }

    setModalMode('edit');
    setIsModalVisible(true);
  };

  const handleDelete = async (product: AdminProduct) => {
    try {
      // Tìm raw product data để lấy ProductID chính xác
      // Thử nhiều cách so sánh để tìm đúng product
      const rawProduct = allProductsRaw.find(
        (p: any) =>
          String(p.ProductID || '') === String(product.id) ||
          String(p._id || '') === String(product.id) ||
          String(p.id || '') === String(product.id),
      );

      // Ưu tiên sử dụng ProductID nếu có, nếu không thì dùng _id, cuối cùng mới dùng product.id
      let productIdToUse = '';
      if (rawProduct) {
        productIdToUse = String(rawProduct.ProductID || rawProduct._id || rawProduct.id || '');
      } else {
        // Nếu không tìm thấy rawProduct, sử dụng product.id trực tiếp
        productIdToUse = String(product.id || '');
      }

      if (!productIdToUse) {
        throw new Error('Không tìm thấy ID sản phẩm');
      }

      console.log('🔄 Vô hiệu hóa sản phẩm:', {
        adminProductId: product.id,
        rawProductId: rawProduct?.ProductID,
        rawProduct_id: rawProduct?._id,
        rawProductObjectId: rawProduct?.id,
        usingProductId: productIdToUse,
        rawProduct: rawProduct,
      });

      // Axios sẽ tự động encode URL, không cần encodeURIComponent
      const patchResponse = await apiClient.patch(`/api/products/${productIdToUse}`, {
        Status: 'Discontinued',
      });
      console.log('✅ Response:', patchResponse.data);
      message.success('Sản phẩm đã được vô hiệu hóa');
      // Refresh danh sách sản phẩm - load tất cả (bao gồm cả đã vô hiệu hóa)
      const firstPage = await apiClient.get(
        '/api/products?limit=100&page=1&includeDiscontinued=true',
      );
      const responseData = firstPage.data;
      let productList: any[] = [];
      let totalPages = 1;

      if (Array.isArray(responseData)) {
        productList = responseData;
      } else if (responseData?.data && Array.isArray(responseData.data)) {
        productList = responseData.data;
        totalPages = responseData.totalPages || 1;
      } else if (responseData?.items && Array.isArray(responseData.items)) {
        productList = responseData.items;
      }

      if (totalPages > 1) {
        for (let p = 2; p <= totalPages; p++) {
          const resp = await apiClient.get(
            `/api/products?limit=100&page=${p}&includeDiscontinued=true`,
          );
          const respData = resp.data;
          if (Array.isArray(respData)) {
            productList.push(...respData);
          } else if (respData?.data && Array.isArray(respData.data)) {
            productList.push(...respData.data);
          } else if (respData?.items && Array.isArray(respData.items)) {
            productList.push(...respData.items);
          }
        }
      }

      setAllProductsRaw(productList);
      const formattedProducts = formatProducts(productList);
      setProducts(formattedProducts);
    } catch (error: any) {
      console.error('❌ Error vô hiệu hóa sản phẩm:', error);
      console.error('Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        url: error?.config?.url,
        productId: product.id,
      });
      const errorMessage =
        error?.response?.data?.detail || error?.message || 'Không thể vô hiệu hóa sản phẩm';
      message.error(`Không thể vô hiệu hóa sản phẩm: ${errorMessage}`);
    }
  };

  const handleSubmit = async (values: any) => {
    console.log('🔵 view/ProductsView.handleSubmit called with values:', values);

    try {
      // Transform the data to match backend schema
      // InlineProductForm gửi Image (không phải ImageURL), nên cần check cả 2
      const imageUrl = values.Image || values.ImageURL;
      console.log('🔵 Image value from values:', {
        Image: values.Image,
        ImageURL: values.ImageURL,
        finalImageUrl: imageUrl,
      });

      // Validate CategoryID
      console.log('🔍 Categories available:', categories);
      console.log('🔍 Selected CategoryID:', values.CategoryID);
      if (!values.CategoryID || values.CategoryID === 'undefined' || values.CategoryID === 'null') {
        message.error('Vui lòng chọn danh mục sản phẩm!');
        return;
      }

      const foundCategory = categories.find((c) => String(c.CategoryID) === String(values.CategoryID));
      console.log('🔍 Found category:', foundCategory);
      
      const productData: any = {
        ProductName: values.ProductName?.trim() || '',
        Description: values.Description?.trim() || '',
        Price: Number(values.Price) || 0,
        Stock: Number(values.Stock) || 0,
        Status: 'Available',
        Image: imageUrl, // Sửa từ values.ImageURL thành imageUrl (check cả Image và ImageURL)
        CategoryID: String(values.CategoryID).trim(), // Đảm bảo là string và trim
        CategoryName: foundCategory?.CategoryName || 'Uncategorized',
      };

      // Thêm Brand nếu có (Brand là optional)
      if (values.Brand && values.Brand !== '' && values.Brand !== 'undefined' && values.Brand !== 'null') {
        productData.Brand = String(values.Brand).trim();
      }

      // Khi tạo sản phẩm mới, luôn set IsNew = true
      if (modalMode === 'add') {
        productData.IsNew = true;
      }

      console.log('🔵 Submitting product data:', productData);

      if (modalMode === 'add') {
        await apiClient.post('/api/products', productData);
        console.log('✅ Product created successfully, showing success message');
        message.success('Thêm sản phẩm thành công');
      } else {
        // Tìm raw product để lấy ProductID chính xác
        const rawProductForEdit = allProductsRaw.find(
          (p: any) =>
            String(p.ProductID || '') === String(editingProduct?.id) ||
            String(p._id || '') === String(editingProduct?.id) ||
            String(p.id || '') === String(editingProduct?.id),
        );

        const productIdToUse = rawProductForEdit
          ? String(rawProductForEdit.ProductID || rawProductForEdit._id || rawProductForEdit.id)
          : String(editingProduct?.id || '');

        if (!productIdToUse) {
          throw new Error('Không tìm thấy ID sản phẩm để cập nhật');
        }

        await apiClient.patch(`/api/products/${productIdToUse}`, productData);
        message.success('Cập nhật sản phẩm thành công');
      }

      setIsModalVisible(false);
      // Refresh danh sách sản phẩm - load tất cả (bao gồm cả đã vô hiệu hóa)
      const firstPage = await apiClient.get(
        '/api/products?limit=100&page=1&includeDiscontinued=true',
      );
      const response = firstPage.data;
      let productList: any[] = [];
      let totalPages = 1;

      if (Array.isArray(response)) {
        productList = response;
      } else if (response?.data && Array.isArray(response.data)) {
        productList = response.data;
        totalPages = response.totalPages || 1;
      } else if (response?.items && Array.isArray(response.items)) {
        productList = response.items;
      }

      console.log(
        'Refreshed products:',
        productList.length,
        'total:',
        response?.total || productList.length,
      ); // For debugging

      if (totalPages > 1) {
        for (let p = 2; p <= totalPages; p++) {
          const resp = await apiClient.get(
            `/api/products?limit=100&page=${p}&includeDiscontinued=true`,
          );
          const respData = resp.data;
          if (Array.isArray(respData)) {
            productList.push(...respData);
          } else if (respData?.data && Array.isArray(respData.data)) {
            productList.push(...respData.data);
          } else if (respData?.items && Array.isArray(respData.items)) {
            productList.push(...respData.items);
          }
        }
      }

      setAllProductsRaw(productList);
      const formattedProducts = formatProducts(productList);
      setProducts(formattedProducts);
    } catch (error: any) {
      console.error('Error submitting product:', error); // For debugging
      message.error('Có lỗi xảy ra: ' + (error.response?.data?.detail || error.message));
    }
  };

  const formatProducts = (data: any[]): AdminProduct[] => {
    const sorted = [...data].sort((a: any, b: any) => {
      const ta = new Date(a.CreatedAt || a.createdAt || a.created_at || a.UpdatedAt || 0).getTime();
      const tb = new Date(b.CreatedAt || b.createdAt || b.created_at || b.UpdatedAt || 0).getTime();
      return tb - ta; // mới nhất trước
    });
    return sorted.map((p: any) => ({
      id: p.ProductID || p._id,
      name: p.ProductName,
      category: p.CategoryName,
      price: `₫${(p.Price || 0).toLocaleString()}`,
      stock: p.Stock || 0,
      status:
        p.Status === 'Discontinued' || p.Status === 'deactivated'
          ? 'Vô hiệu hóa'
          : p.Stock > 10
          ? 'Có sẵn'
          : p.Stock > 0
          ? 'Sắp hết'
          : 'Hết hàng',
      rating: `${p.Rating || 0}⭐`,
    }));
  };

  // Store raw products for stats calculation
  const [allProductsRaw, setAllProductsRaw] = useState<any[]>([]);

  // Fetch products on component mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Load tất cả sản phẩm để tính stats (bao gồm cả đã vô hiệu hóa)
        // Backend trả về format: { data: [], total, page, limit, totalPages }
        const firstPage = await apiClient.get(
          '/api/products?limit=100&page=1&includeDiscontinued=true',
        );
        console.log('API Response:', firstPage); // Debug
        const response = firstPage.data;
        console.log('Response data:', response); // Debug

        // Xử lý response: có thể là object { data: [] } hoặc array trực tiếp
        let productList: any[] = [];
        let total = 0;
        let totalPages = 1;

        if (Array.isArray(response)) {
          // Fallback: nếu backend chưa update, response là array
          productList = response;
          total = response.length;
        } else if (response?.data && Array.isArray(response.data)) {
          // Format mới: { data: [], total, page, limit, totalPages }
          productList = response.data;
          total = response.total || productList.length;
          totalPages = response.totalPages || 1;
        } else if (response?.items && Array.isArray(response.items)) {
          // Format khác: { items: [] }
          productList = response.items;
          total = response.total || productList.length;
        }

        // Nếu có nhiều trang, load tất cả
        if (totalPages > 1) {
          const additionalRequests = [];
          for (let p = 2; p <= totalPages; p++) {
            additionalRequests.push(
              apiClient.get(`/api/products?limit=100&page=${p}&includeDiscontinued=true`),
            );
          }
          const additionalResponses = await Promise.all(additionalRequests);
          additionalResponses.forEach((resp) => {
            const respData = resp.data;
            if (Array.isArray(respData)) {
              productList.push(...respData);
            } else if (respData?.data && Array.isArray(respData.data)) {
              productList.push(...respData.data);
            } else if (respData?.items && Array.isArray(respData.items)) {
              productList.push(...respData.items);
            }
          });
        }

        console.log('Fetched products:', productList.length, 'total:', total); // For debugging
        setAllProductsRaw(productList);

        // Sắp xếp theo thời gian tạo mới nhất trước
        productList.sort((a: any, b: any) => {
          const ta = new Date(
            a.CreatedAt || a.createdAt || a.created_at || a.UpdatedAt || 0,
          ).getTime();
          const tb = new Date(
            b.CreatedAt || b.createdAt || b.created_at || b.UpdatedAt || 0,
          ).getTime();
          return tb - ta; // desc
        });

        // Transform API data to AdminProduct format
        const formattedProducts: AdminProduct[] = productList.map((p: any) => ({
          id: p.ProductID || p._id,
          name: p.ProductName,
          category: p.CategoryName || '',
          price: `₫${(p.Price || 0).toLocaleString()}`,
          stock: p.Stock || 0,
          status:
            p.Status === 'Discontinued' || p.Status === 'deactivated'
              ? 'Vô hiệu hóa'
              : (p.Stock || 0) > 10
              ? 'Có sẵn'
              : (p.Stock || 0) > 0
              ? 'Sắp hết'
              : 'Hết hàng',
          rating: `${p.Rating || 0}⭐`,
        }));

        setProducts(formattedProducts);
      } catch (error) {
        console.error('Error fetching products:', error);
        message.error('Không thể tải danh sách sản phẩm');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Fetch categories
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiClient.get('/api/categories');
        console.log('📋 Categories API response:', response.data);
        // Xử lý response có thể là array hoặc object có data/items
        let categoryList: any[] = [];
        const data = response.data;

        if (Array.isArray(data)) {
          categoryList = data;
        } else if (data?.data && Array.isArray(data.data)) {
          categoryList = data.data;
        } else if (data?.items && Array.isArray(data.items)) {
          categoryList = data.items;
        }

        // Map từ API response (có thể có _id) sang Category format (cần CategoryID)
        const mappedCategories: Category[] = categoryList
          .filter((cat) => cat && (cat.CategoryID || cat._id) && cat.CategoryName)
          .map((cat) => ({
            CategoryID: String(cat.CategoryID || cat._id || ''),
            CategoryName: String(cat.CategoryName || ''),
            CreatedAt: cat.CreatedAt,
            UpdatedAt: cat.UpdatedAt,
          }));

        console.log('📋 Processed categories:', mappedCategories);
        setCategories(mappedCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
        message.error('Không thể tải danh sách danh mục');
      }
    };

    fetchCategories();
  }, []);

  // Tính stats từ tất cả sản phẩm trong database (raw data)
  const stats = {
    total: allProductsRaw.length,
    available: allProductsRaw.filter((p: any) => {
      const stock = p.Stock || 0;
      return p.Status !== 'deactivated' && stock > 10;
    }).length,
    lowStock: allProductsRaw.filter((p: any) => {
      const stock = p.Stock || 0;
      return p.Status !== 'deactivated' && stock > 0 && stock <= 10;
    }).length,
    outOfStock: allProductsRaw.filter((p: any) => {
      const stock = p.Stock || 0;
      return p.Status === 'deactivated' || stock === 0;
    }).length,
    totalValue: allProductsRaw.reduce((sum: number, p: any) => {
      const price = Number(p.Price || 0);
      const stock = Number(p.Stock || 0);
      return sum + price * stock;
    }, 0),
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Reset về trang 1 khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, statusFilter]);

  // Tính toán sản phẩm hiển thị trên trang hiện tại
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const totalPages = Math.ceil(filteredProducts.length / pageSize);

  const columns = [
    {
      key: 'id',
      label: 'Mã SP',
      render: (product: AdminProduct) => (
        <span className='truncate block max-w-[100px]' title={product.id}>
          {product.id}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Tên sản phẩm',
      render: (product: AdminProduct) => (
        <span className='truncate block max-w-[200px]' title={product.name}>
          {product.name}
        </span>
      ),
    },
    {
      key: 'category',
      label: 'Danh mục',
      render: (product: AdminProduct) => (
        <span className='truncate block max-w-[120px]' title={product.category}>
          {product.category}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Giá',
      render: (product: AdminProduct) => (
        <span className='truncate block max-w-[100px]' title={product.price}>
          {product.price}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'Tồn kho',
      render: (product: AdminProduct) => (
        <span
          className='block text-center text-xs px-2 py-0.5 rounded w-[64px] truncate'
          title={String(product.stock)}
        >
          {product.stock}
        </span>
      ),
    },
    {
      key: 'rating',
      label: 'Đánh giá',
      render: (product: AdminProduct) => (
        <span
          className='block text-center text-xs px-2 py-0.5 rounded w-[72px] truncate'
          title={product.rating}
        >
          {product.rating}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (product: AdminProduct) => (
        <div className='flex flex-col gap-1 items-center'>
          <button
            className={`px-2 py-1 rounded text-xs font-medium w-full text-center transition-colors ${
              product.status === 'Có sẵn'
                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                : product.status === 'Sắp hết'
                ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                : 'bg-red-100 text-red-800 hover:bg-red-200'
            }`}
            title={product.status}
          >
            {product.status}
          </button>
        </div>
      ),
    },
  ];

  // Hiển thị loading
  if (loading) {
    return (
      <div className='flex items-center justify-center h-screen'>
        <p className='text-gray-600 text-lg'>Đang tải sản phẩm...</p>
      </div>
    );
  }

  return (
    <div className='p-8 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Quản lý Sản phẩm</h1>
          <p className='text-foreground-muted mt-2'>Quản lý tất cả các sản phẩm mỹ phẩm</p>
        </div>
        <Button variant='primary' onClick={handleAdd}>
          + Thêm sản phẩm
        </Button>
      </div>

      {/* Modal xem chi tiết */}
      <Modal
        title='Chi tiết sản phẩm'
        open={isViewModalVisible}
        onCancel={() => setIsViewModalVisible(false)}
        footer={[
          <AntButton key='close' onClick={() => setIsViewModalVisible(false)}>
            Đóng
          </AntButton>,
          <AntButton
            key='edit'
            type='primary'
            onClick={() => {
              setIsViewModalVisible(false);
              if (viewingProduct) {
                handleEdit(viewingProduct);
              }
            }}
          >
            Sửa sản phẩm
          </AntButton>,
        ]}
        width={800}
      >
        {viewingProduct && (
          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <p className='text-sm text-gray-500'>Mã sản phẩm</p>
                <p className='font-semibold'>{viewingProduct.id}</p>
              </div>
              <div>
                <p className='text-sm text-gray-500'>Tên sản phẩm</p>
                <p className='font-semibold'>{viewingProduct.name}</p>
              </div>
              <div>
                <p className='text-sm text-gray-500'>Danh mục</p>
                <p className='font-semibold'>{viewingProduct.category}</p>
              </div>
              <div>
                <p className='text-sm text-gray-500'>Giá</p>
                <p className='font-semibold text-pink-600'>{viewingProduct.price}</p>
              </div>
              <div>
                <p className='text-sm text-gray-500'>Tồn kho</p>
                <p className='font-semibold'>{viewingProduct.stock}</p>
              </div>
              <div>
                <p className='text-sm text-gray-500'>Trạng thái</p>
                <p className='font-semibold'>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      viewingProduct.status === 'Có sẵn'
                        ? 'bg-green-100 text-green-800'
                        : viewingProduct.status === 'Sắp hết'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {viewingProduct.status}
                  </span>
                </p>
              </div>
              <div>
                <p className='text-sm text-gray-500'>Đánh giá</p>
                <p className='font-semibold'>{viewingProduct.rating}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title={modalMode === 'add' ? 'Thêm sản phẩm mới' : 'Chỉnh sửa sản phẩm'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={1200}
        style={{ top: 20 }}
        styles={{
          body: {
            padding: '24px',
            maxHeight: '90vh',
            overflow: 'visible',
          },
          content: {
            overflow: 'visible',
          },
        }}
      >
        <ProductForm
          mode={modalMode}
          initialValues={editingProduct}
          categories={categories}
          onSubmit={handleSubmit}
        />
      </Modal>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4'>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Tổng sản phẩm</p>
          <p className='text-2xl font-bold text-foreground mt-2'>{stats.total}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Có sẵn</p>
          <p className='text-2xl font-bold text-success mt-2'>{stats.available}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Sắp hết</p>
          <p className='text-2xl font-bold text-warning mt-2'>{stats.lowStock}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Hết hàng</p>
          <p className='text-2xl font-bold text-danger mt-2'>{stats.outOfStock}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Giá trị kho</p>
          <p className='text-2xl font-bold text-foreground mt-2'>
            ₫{(stats.totalValue / 1000000).toFixed(1)}M
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className='bg-surface border border-border rounded-lg p-6'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <Input
            placeholder='Tìm kiếm sản phẩm...'
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
          <select
            aria-label='tạm'
            value={categoryFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setCategoryFilter(e.target.value)
            }
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả danh mục</option>
            {categories.map((category: Category) => (
              <option key={category.CategoryID} value={category.CategoryID}>
                {category.CategoryName}
              </option>
            ))}
          </select>
          <select
            aria-label='tạm'
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả trạng thái</option>
            <option value='Có sẵn'>Có sẵn</option>
            <option value='Sắp hết'>Sắp hết</option>
            <option value='Hết hàng'>Hết hàng</option>
          </select>
          {/* <Button variant='primary'>Tìm kiếm</Button> */}
        </div>
      </div>

      {/* Table */}
      <div className='space-y-4'>
        <div className='flex items-center justify-between'>
          <p className='text-sm text-foreground-muted'>
            Hiển thị {paginatedProducts.length} / {filteredProducts.length} sản phẩm
          </p>
        </div>
        <Table
          showActions={false}
          columns={[
            ...columns,
            {
              key: 'actions',
              label: 'Thao tác',
              render: (product: AdminProduct) => (
                <div className='flex flex-col gap-1 items-center'>
                  <button
                    onClick={() => handleView(product)}
                    className='text-primary hover:text-primary-light transition-colors flex items-center gap-1 px-2 py-1 text-xs w-full justify-center'
                    title='Xem'
                  >
                    <EyeOutlined />
                    <span className='hidden sm:inline'>Xem</span>
                  </button>
                  <button
                    onClick={() => handleEdit(product)}
                    className='text-primary hover:text-primary-light transition-colors flex items-center gap-1 px-2 py-1 text-xs w-full justify-center'
                    title='Sửa'
                  >
                    <EditOutlined />
                    <span className='hidden sm:inline'>Sửa</span>
                  </button>
                  <AntButton
                    type='default'
                    danger
                    icon={<StopOutlined />}
                    onClick={() => {
                      Modal.confirm({
                        title: 'Vô hiệu hóa sản phẩm',
                        content: 'Bạn có chắc chắn muốn vô hiệu hóa sản phẩm này không?',
                        okText: 'Đồng ý',
                        cancelText: 'Hủy',
                        onOk: () => handleDelete(product),
                      });
                    }}
                    size='small'
                    className='text-xs'
                  >
                    <span className='hidden sm:inline' title='Vô hiệu hóa'>
                      Vô hiệu hóa
                    </span>
                    <span className='sm:hidden' title='Vô hiệu'>
                      Vô hiệu
                    </span>
                  </AntButton>
                </div>
              ),
            },
          ]}
          data={paginatedProducts}
        />
        {totalPages > 1 && (
          <div className='flex justify-end mt-4'>
            <Pagination
              current={currentPage}
              total={filteredProducts.length}
              pageSize={pageSize}
              showSizeChanger
              showQuickJumper
              showTotal={(total, range) => `${range[0]}-${range[1]} của ${total} sản phẩm`}
              onChange={(page, size) => {
                setCurrentPage(page);
                if (size !== pageSize) {
                  setPageSize(size);
                  setCurrentPage(1);
                }
              }}
              pageSizeOptions={['10', '20', '50', '100']}
            />
          </div>
        )}
      </div>
    </div>
  );
}
