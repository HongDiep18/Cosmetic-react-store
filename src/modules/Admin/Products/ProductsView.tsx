import type { AdminProduct } from '~/types/admin';
import Table from '../shared/Table';
import { useCallback, useEffect, useState } from 'react';
import { Button, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import ProductForm from './ProductForm';
import apiClient from '~/lib/axios';

export default function ProductsView() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct>();

  const fetchProducts = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/products');
      const list = Array.isArray(response.data) ? response.data : response.data?.data || [];
      const mapped = (list as any[]).map((p: any) => ({
        id: String(p.ProductID || p._id || p.id || ''),
        name: p.ProductName || p.name || '',
        category: p.CategoryName || p.category || '',
        price: `₫${Number(p.Price || p.price || 0).toLocaleString('vi-VN')}`,
        stock: Number(p.Stock ?? p.quantity ?? 0),
        status: p.Status || p.status || 'Có sẵn',
        rating: `${Number(p.Rating || p.rating || 0)}⭐`,
        quantity: Number(p.Stock ?? p.quantity ?? 0),
      }));
      setProducts(mapped);
    } catch (error) {
      message.error('Có lỗi xảy ra khi tải dữ liệu!');
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSubmit = async (values: Partial<AdminProduct>) => {
    // Chuyển sang schema backend
    const payload = {
      ProductName: values.name,
      Description: (values as any).description || '',
      Price: Number((values as any).price ?? 0),
      Stock: Number((values as any).quantity ?? (values as any).stock ?? 0),
      Status: values.status || 'Available',
      Image: (values as any).image,
      CategoryID: (values as any).CategoryID,
    };
    if (selectedProduct?.id) {
      await apiClient.patch(`/api/products/${selectedProduct.id}`, payload);
    } else {
      await apiClient.post('/api/products', payload);
    }
    await fetchProducts();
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
      <Table columns={columns} data={products as unknown as Record<string, unknown>[]} />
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
