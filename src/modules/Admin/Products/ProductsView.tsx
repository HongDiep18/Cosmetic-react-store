import type { AdminProduct } from '~/types/admin';
import Table from '../shared/Table';
import { useCallback, useEffect, useState } from 'react';
import { Button, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import ProductForm from './ProductForm';
import apiClient from '~/lib/axios';

export default function ProductsView() {
  console.log('🎬 ProductsView component rendered');

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct>();

  const fetchProducts = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/products');
      console.log('📦 API Response:', response.data);

      // Xử lý nhiều trường hợp response format
      let list: any[] = [];
      if (Array.isArray(response.data)) {
        list = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        list = response.data.data;
      } else if (response.data?.items && Array.isArray(response.data.items)) {
        list = response.data.items;
      } else {
        console.warn('⚠️ Unexpected response format:', response.data);
        list = [];
      }

      // Đảm bảo list là array trước khi map
      if (!Array.isArray(list)) {
        console.error('❌ list is not an array:', list);
        setProducts([]);
        return;
      }

      const mapped = list.map((p: any) => {
        const productImage = p.Image || p.image || '';
        return {
          id: String(p.ProductID || p._id || p.id || ''),
          name: p.ProductName || p.name || '',
          category: p.CategoryName || p.category || '',
          price: `₫${Number(p.Price || p.price || 0).toLocaleString('vi-VN')}`,
          stock: Number(p.Stock ?? p.quantity ?? 0),
          status: p.Status || p.status || 'Có sẵn',
          rating: `${Number(p.Rating || p.rating || 0)}⭐`,
          quantity: Number(p.Stock ?? p.quantity ?? 0),
          image: productImage, // Map Image từ backend
          description: p.Description || p.description || '',
          CategoryID: p.CategoryID || p.categoryId || '',
        };
      });
      setProducts(mapped);
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      message.error('Có lỗi xảy ra khi tải dữ liệu!');
      setProducts([]); // Đảm bảo set empty array khi có lỗi
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSubmit = async (values: Partial<AdminProduct>) => {
    console.log('🔵 ProductsView.handleSubmit - Received values:', values);
    console.log('🔵 CategoryID from values:', (values as any).CategoryID);
    console.log('🔵 Type of CategoryID:', typeof (values as any).CategoryID);
    console.log('🔵 Image value:', (values as any).Image || (values as any).image);

    // Chuyển sang schema backend - kiểm tra cả Image (hoa) và image (thường)
    const imageUrl = (values as any).Image || (values as any).image;

    if (!imageUrl) {
      console.error('❌ ProductsView: Image URL is missing!');
      message.error('Vui lòng chọn ảnh cho sản phẩm!');
      return;
    }

    // Chuẩn hóa CategoryID từ form (hỗ trợ nhiều biến thể)
    const normalizedCategoryId =
      (values as any).CategoryID ||
      (values as any).categoryId ||
      (values as any).CategoryId ||
      (values as any).categoryID ||
      '';

    if (!normalizedCategoryId || String(normalizedCategoryId).trim() === '') {
      message.error('Vui lòng chọn danh mục!');
      return;
    }

    const payload: any = {
      ProductName: values.ProductName || (values as any).name || '',
      Description: (values as any).Description || (values as any).description || '',
      Price: Number((values as any).Price ?? (values as any).price ?? 0),
      Stock: Number((values as any).Stock ?? (values as any).quantity ?? (values as any).stock ?? 0),
      Status: values.Status || (values as any).status || 'Available',
      Image: String(imageUrl), // Convert sang string
      CategoryID: String(normalizedCategoryId),
    };

    // Thêm Brand nếu có (Brand là optional)
    if ((values as any).Brand && (values as any).Brand !== '' && (values as any).Brand !== 'undefined' && (values as any).Brand !== 'null') {
      payload.Brand = String((values as any).Brand).trim();
    }

    // Khi tạo sản phẩm mới, luôn set IsNew = true
    if (!selectedProduct?.id) {
      payload.IsNew = true;
    }

    console.log('🔵 ProductsView - Payload to API:', payload);
    try {
      if (selectedProduct?.id) {
        await apiClient.patch(`/api/products/${selectedProduct.id}`, payload);
        message.success('Cập nhật sản phẩm thành công!');
      } else {
        await apiClient.post('/api/products', payload);
        message.success('Thêm sản phẩm thành công!');
      }
      await fetchProducts();
      setModalOpen(false);
      setSelectedProduct(undefined);
    } catch (error: any) {
      console.error('❌ Error in ProductsView.handleSubmit:', error);
      
      // Xử lý lỗi chi tiết hơn
      let errorMsg = 'Có lỗi xảy ra khi lưu sản phẩm!';
      
      if (error?.response?.data) {
        // Nếu data là object, chuyển thành string
        if (typeof error.response.data === 'object') {
          errorMsg = JSON.stringify(error.response.data);
        } else {
          errorMsg = String(error.response.data);
        }
      } else if (error?.message) {
        errorMsg = error.message;
      }
      
      message.error(errorMsg);
      // Không throw error nữa, để ProductForm không show duplicate error message
      // Modal sẽ không đóng khi có lỗi
    }
  };

  const handleDeactivate = async (id: string) => {
    try {
      await apiClient.patch(`/api/products/${id}`, { status: 'Vô hiệu' });
      message.success('Vô hiệu hóa sản phẩm thành công!');
      fetchProducts();
    } catch (error) {
      message.error('Có lỗi xảy ra, vui lòng thử lại!');
    }
  };

  const columns = [
    { key: 'name', label: 'Tên sản phẩm' },
    { key: 'price', label: 'Giá' },
    { key: 'quantity', label: 'Số lượng' },
    { key: 'status', label: 'Trạng thái' },
    {
      key: 'actions',
      label: 'Hành động',
      render: (product: AdminProduct) => (
        <div className='flex gap-2'>
          <Button
            type='link'
            onClick={() => {
              setSelectedProduct(product);
              setModalOpen(true);
            }}
          >
            Sửa
          </Button>
          {product.status !== 'Vô hiệu' && (
            <Button type='link' danger onClick={() => handleDeactivate(product.id)}>
              Vô hiệu hóa
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className='space-y-4'>
      <div className='flex justify-between items-center'>
        <h2 className='text-xl font-semibold'>Quản lý sản phẩm</h2>
        <Button
          type='primary'
          icon={<PlusOutlined />}
          onClick={() => {
            setSelectedProduct(undefined);
            setModalOpen(true);
          }}
        >
          Thêm sản phẩm
        </Button>
      </div>
      <Table columns={columns} data={products} />
      <ProductForm
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedProduct(undefined);
        }}
        onSubmit={handleSubmit}
        initialValues={selectedProduct}
        title={selectedProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
      />
    </div>
  );
}
