import { useState } from 'react';
import Table from '../shared/Table';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { adminReviews } from '~/data/mockData';

export default function ReviewsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');

  const reviews = adminReviews;

  const stats = {
    total: reviews.length,
    approved: reviews.filter((r) => r.status === 'Đã duyệt').length,
    pending: reviews.filter((r) => r.status === 'Chờ duyệt').length,
    avgRating: (reviews.reduce((sum, r) => sum + r.ratingValue, 0) / reviews.length).toFixed(1),
  };

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.reviewer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || review.status === statusFilter;
    const matchesRating =
      ratingFilter === 'all' || review.ratingValue === Number.parseInt(ratingFilter);
    return matchesSearch && matchesStatus && matchesRating;
  });

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'product', label: 'Sản phẩm' },
    { key: 'reviewer', label: 'Người đánh giá' },
    { key: 'rating', label: 'Đánh giá' },
    { key: 'date', label: 'Ngày' },
    { key: 'status', label: 'Trạng thái' },
  ];

  return (
    <div className='p-8 space-y-6'>
      <div>
        <h1 className='text-3xl font-bold text-foreground'>Quản lý Đánh giá</h1>
        <p className='text-foreground-muted mt-2'>
          Kiểm duyệt các bình luận và đánh giá của khách hàng
        </p>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Tổng đánh giá</p>
          <p className='text-2xl font-bold text-foreground mt-2'>{stats.total}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đã duyệt</p>
          <p className='text-2xl font-bold text-success mt-2'>{stats.approved}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Chờ duyệt</p>
          <p className='text-2xl font-bold text-warning mt-2'>{stats.pending}</p>
        </div>
        <div className='bg-surface border border-border rounded-lg p-4'>
          <p className='text-foreground-muted text-sm'>Đánh giá trung bình</p>
          <p className='text-2xl font-bold text-primary mt-2'>{stats.avgRating}</p>
        </div>
      </div>

      <div className='bg-surface border border-border rounded-lg p-6'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <Input
            placeholder='Tìm kiếm sản phẩm hoặc người đánh giá...'
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
          <select
            aria-label='tạm'
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả trạng thái</option>
            <option value='Đã duyệt'>Đã duyệt</option>
            <option value='Chờ duyệt'>Chờ duyệt</option>
          </select>
          <select
            aria-label='tạm'
            value={ratingFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRatingFilter(e.target.value)}
            className='px-4 py-2 bg-surface-light border border-border rounded text-foreground focus:outline-none focus:border-primary'
          >
            <option value='all'>Tất cả sao</option>
            <option value='5'>5 sao</option>
            <option value='4'>4 sao</option>
            <option value='3'>3 sao</option>
            <option value='2'>2 sao</option>
            <option value='1'>1 sao</option>
          </select>
          {/* <Button variant='primary'>Tìm kiếm</Button> */}
        </div>
      </div>

      <Table columns={columns} data={filteredReviews} />
    </div>
  );
}
