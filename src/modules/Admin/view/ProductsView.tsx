import { useEffect, useState } from 'react';
import Input from '../shared/Input';
import Button from '../shared/Button';
import Table from '../shared/Table';
import type { AdminProduct } from '~/types/admin';
import { Category } from '~/data/categories';

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch products on component mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:8080/api/v1/products/');
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();

        // Transform API data to AdminProduct format and sort by ProductID numerically
        const formattedProducts: AdminProduct[] = data
          .map((p: any) => ({
            id: p.ProductID,
            name: p.ProductName,
            category: p.CategoryName,
            price: `₫${p.Price.toLocaleString()}`,
            stock: p.Stock,
            status: p.Stock > 10 ? 'Có sẵn' : p.Stock > 0 ? 'Sắp hết' : 'Hết hàng',
            rating: `${p.Rating}⭐`,
          }))
          .sort((a: AdminProduct, b: AdminProduct) => {
            // Extract numeric values from IDs and compare
            const numA = parseInt(a.id.replace(/\D/g, ''));
            const numB = parseInt(b.id.replace(/\D/g, ''));
            return numA - numB;
          });

        setProducts(formattedProducts);
      } catch (error) {
        console.error('Error fetching products:', error);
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
        const response = await fetch('http://localhost:8080/api/v1/categories/');
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const stats = {
    total: products.length,
    available: products.filter((p) => p.status === 'Có sẵn').length,
    lowStock: products.filter((p) => p.status === 'Sắp hết').length,
    outOfStock: products.filter((p) => p.status === 'Hết hàng').length,
    totalValue: products.reduce(
      (sum, p) => sum + Number.parseInt(p.price.replace(/[₫,.]/g, '')),
      0,
    ),
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const columns = [
    { key: 'id', label: 'Mã sản phẩm' },
    { key: 'name', label: 'Tên sản phẩm' },
    { key: 'category', label: 'Danh mục' },
    { key: 'price', label: 'Giá' },
    { key: 'stock', label: 'Tồn kho' },
    { key: 'rating', label: 'Đánh giá' },
    { key: 'status', label: 'Trạng thái' },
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
        <Button variant='primary'>+ Thêm sản phẩm</Button>
      </div>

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
            value={categoryFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setCategoryFilter(e.target.value)
            }
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả danh mục</option>
            {categories.map((category: Category) => (
              <option key={category.CategoryID} value={category.CategoryName}>
                {category.CategoryName}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả trạng thái</option>
            <option value='Có sẵn'>Có sẵn</option>
            <option value='Sắp hết'>Sắp hết</option>
            <option value='Hết hàng'>Hết hàng</option>
          </select>
          <Button variant='primary'>Tìm kiếm</Button>
        </div>
      </div>

      {/* Table */}
      <Table columns={columns} data={filteredProducts} />
    </div>
  );
}
