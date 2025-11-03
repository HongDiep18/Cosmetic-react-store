import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Separator } from '~/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { Textarea } from '~/components/ui/textarea';
import { Star, ShoppingCart, Minus, Plus, Package, Shield, Truck } from 'lucide-react';// mới
import { Card, CardContent } from '~/components/ui/card';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import type { Product, Review } from '~/types/product';

import axios from '~/lib/axios';


export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  // useEffect(() => {
  //   const fetchProductDetails = async () => {
  //     try {
  //       setLoading(true);
  //       setError(null);
        
  //       const productResponse = await axios.get(`/products/${params.id}`);
  //       setProduct(productResponse.data);
        
  //       const reviewsResponse = await axios.get(`/products/${params.id}/reviews`);
  //       setReviews(reviewsResponse.data);
  //     } catch (error) {
  //       setError('Có lỗi xảy ra khi tải thông tin sản phẩm. Vui lòng thử lại sau.');
  //       console.error('Error fetching product details:', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   if (params.id) {
  //     fetchProductDetails();
  //   }
  // }, [params.id]);
  // ProductDetailPage.tsx
useEffect(() => {
  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("🟢 ProductDetailPage params.id:", params.id);
      const productResponse = await axios.get(`/products/${params.id}/detail`);
      console.log("✅ Product detail:", productResponse.data);

      setProduct(productResponse.data);

      const reviewsResponse = await axios.get(`/products/${params.id}/reviews`);
      setReviews(reviewsResponse.data);
    } catch (error) {
      setError('Có lỗi xảy ra khi tải thông tin sản phẩm. Vui lòng thử lại sau.');
      console.error('Error fetching product details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (params.id) {
    fetchProductDetails();
  }
}, [params.id]);


  if (loading) {
    return (
      <div className='container mx-auto px-4 py-12'>
        <p className='text-center text-muted-foreground'>Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className='container mx-auto px-4 py-12'>
        <p className='text-center text-destructive'>{error || 'Không tìm thấy sản phẩm'}</p>
      </div>
    );
  }

  const discountPercent = product.OriginalPrice
    ? Math.round(((product.OriginalPrice - product.Price) / product.OriginalPrice) * 100)
    : 0;

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, Math.min(product.Stock, prev + delta)));
  };

  const handleSubmitReview = async () => {
    if (!newReview.comment.trim()) {
      return;
    }
    
    try {
      await axios.post(`/products/${params.id}/reviews`, {
        rating: newReview.rating,
        comment: newReview.comment
      });
      
      // Refresh reviews after submission
      const updatedReviews = await axios.get(`/products/${params.id}/reviews`);
      setReviews(updatedReviews.data);
      
      // Reset form
      setNewReview({ rating: 5, comment: '' });
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Có lỗi xảy ra khi gửi đánh giá. Vui lòng thử lại sau.');
    }
  };

  return (
    <div className='min-h-screen py-8'>
      <div className='container mx-auto px-4'>
        {/* Product Info Section */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12'>
          {/* Images */}
          <div className='space-y-4'>
            <div className='relative aspect-square overflow-hidden rounded-lg bg-muted'>
              <img
                src={product.Image || '/placeholder.svg?height=600&width=600'}
                alt={product.ProductName}
                className='object-cover w-full h-full'
              />
              {product.IsNew && (
                <Badge className='absolute top-4 left-4 bg-accent text-accent-foreground'>
                  Mới
                </Badge>
              )}
              {discountPercent > 0 && (
                <Badge className='absolute top-4 right-4 bg-destructive text-destructive-foreground'>
                  -{discountPercent}%
                </Badge>
              )}
            </div>

            {/* Thumbnail Images */}
            {product.Image && (
              <div className='grid grid-cols-4 gap-2'>
                <button
                  key={0}
                  onClick={() => setSelectedImage(0)}
                  className={`relative aspect-square overflow-hidden rounded-md border-2 transition-colors ${
                    selectedImage === 0 ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img
                    src={product.Image || '/placeholder.svg'}
                    alt={`${product.ProductName} 1`}
                    className='object-cover w-full h-full'
                  />
                </button>
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className='space-y-6'>
            <div>
              <h1 className='text-3xl md:text-4xl font-bold mb-2'>{product.ProductName}</h1>
              <div className='flex items-center gap-4 mb-4'>
                <div className='flex items-center gap-1'>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(product.Rating ?? 0)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'fill-muted text-muted'
                      }`}
                    />
                  ))}
                  <span className='ml-2 text-sm text-muted-foreground'>
                    {product.Rating} ({product.ReviewCount} đánh giá)
                  </span>
                </div>
              </div>
            </div>

            <div className='flex items-baseline gap-3'>
              <span className='text-4xl font-bold'>{product.Price.toLocaleString('vi-VN')}₫</span>
              {product.OriginalPrice && (
                <span className='text-xl text-muted-foreground line-through'>
                  {product.OriginalPrice.toLocaleString('vi-VN')}₫
                </span>
              )}
            </div>

            <Separator />

            <div className='space-y-2'>
              <p className='text-muted-foreground'>{product.Description}</p>
              <div className='flex items-center gap-2 text-sm'>
                <span className='font-medium'>Danh mục:</span>
                <Badge variant='secondary'>{product.CategoryName}</Badge>
              </div>
              <div className='flex items-center gap-2 text-sm'>
                <span className='font-medium'>Thương hiệu:</span>
                <span className='text-muted-foreground'>{product.Brand}</span>
              </div>
              <div className='flex items-center gap-2 text-sm'>
                <span className='font-medium'>Tình trạng:</span>
                <span className={product.Stock > 0 ? 'text-green-600' : 'text-destructive'}>
                  {product.Stock > 0 ? `Còn ${product.Stock} sản phẩm` : 'Hết hàng'}
                </span>
              </div>
            </div>

            <Separator />

            {/* Quantity Selector */}
            <div className='space-y-4'>
              <div className='flex items-center gap-4'>
                <span className='font-medium'>Số lượng:</span>
                <div className='flex items-center border rounded-md'>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                  >
                    <Minus className='h-4 w-4' />
                  </Button>
                  <span className='w-12 text-center font-medium'>{quantity}</span>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.Stock}
                  >
                    <Plus className='h-4 w-4' />
                  </Button>
                </div>
              </div>

              <Button size='lg' className='w-full' disabled={product.Stock === 0}>
                <ShoppingCart className='h-5 w-5 mr-2' />
                Thêm vào giỏ hàng
              </Button>
            </div>

            {/* Features */}
            <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4'>
              <Card>
                <CardContent className='flex items-center gap-3 p-4'>
                  <Truck className='h-8 w-8 text-primary' />
                  <div>
                    <p className='font-medium text-sm'>Giao hàng nhanh</p>
                    <p className='text-xs text-muted-foreground'>2-3 ngày</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className='flex items-center gap-3 p-4'>
                  <Shield className='h-8 w-8 text-primary' />
                  <div>
                    <p className='font-medium text-sm'>Bảo hành</p>
                    <p className='text-xs text-muted-foreground'>12 tháng</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className='flex items-center gap-3 p-4'>
                  <Package className='h-8 w-8 text-primary' />
                  <div>
                    <p className='font-medium text-sm'>Đổi trả</p>
                    <p className='text-xs text-muted-foreground'>Trong 7 ngày</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <Tabs defaultValue='reviews' className='w-full'>
          <TabsList className='w-full justify-start'>
            <TabsTrigger value='reviews'>Đánh giá ({reviews.length})</TabsTrigger>
            <TabsTrigger value='description'>Mô tả chi tiết</TabsTrigger>
          </TabsList>

          <TabsContent value='reviews' className='space-y-6 mt-6'>
            {/* Review Form */}
            <Card>
              <CardContent className='p-6 space-y-4'>
                <h3 className='font-semibold text-lg'>Viết đánh giá của bạn</h3>
                <div className='space-y-2'>
                  <label className='text-sm font-medium'>Đánh giá</label>
                  <div className='flex gap-1'>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button key={i} onClick={() => setNewReview({ ...newReview, rating: i + 1 })}>
                        <Star
                          className={`h-6 w-6 cursor-pointer transition-colors ${
                            i < newReview.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'fill-muted text-muted'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className='space-y-2'>
                  <label className='text-sm font-medium'>Nhận xét</label>
                  <Textarea
                    placeholder='Chia sẻ trải nghiệm của bạn về sản phẩm...'
                    value={newReview.comment}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      setNewReview({ ...newReview, comment: e.target.value })
                    }
                    rows={4}
                  />
                </div>
                <Button onClick={handleSubmitReview}>Gửi đánh giá</Button>
              </CardContent>
            </Card>

            {/* Reviews List */}
            <div className='space-y-4'>
                {reviews.length > 0 ? (
                reviews.map((review) => (
                  <Card key={review.ReviewID}>
                    <CardContent className='p-6'>
                      <div className='flex items-start gap-4'>
                        <Avatar>
                          <AvatarFallback>{review.UserName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className='flex-1 space-y-2'>
                          <div className='flex items-center justify-between'>
                            <h4 className='font-semibold'>{review.UserName}</h4>
                            <span className='text-sm text-muted-foreground'>
                              {new Date(review.CreatedAt).toLocaleDateString('vi-VN', { 
                                    year: 'numeric', 
                                    month: 'long', 
                                    day: 'numeric' 
                                })}
                            </span>
                          </div>
                          <div className='flex gap-1'>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.Rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'fill-muted text-muted'
                                }`}
                              />
                            ))}
                          </div>
                          <p className='text-muted-foreground'>{review.Comment}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className='text-center text-muted-foreground py-8'>
                  Chưa có đánh giá nào cho sản phẩm này.
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value='description' className='mt-6'>
            <Card>
              <CardContent className='p-6'>
                <div className='prose max-w-none'>
                  <h3 className='font-semibold text-lg mb-4'>Thông tin chi tiết</h3>
                  <p className='text-muted-foreground leading-relaxed'>{product.Description}</p>
                  <h4 className='font-semibold mt-6 mb-2'>Đặc điểm nổi bật</h4>
                  <ul className='list-disc list-inside space-y-1 text-muted-foreground'>
                    <li>Chất lượng cao cấp, được kiểm định nghiêm ngặt</li>
                    <li>Thiết kế hiện đại, phù hợp với xu hướng</li>
                    <li>Bảo hành chính hãng 12 tháng</li>
                    <li>Giao hàng nhanh chóng toàn quốc</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

