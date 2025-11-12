import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import type { Product, Review } from '~/types/product';
import { getProductById, getProducts } from '../../api/products.api';
import { useCart } from '~/modules/Customer/context/CartContext';

export default function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const location = useLocation();
  const productFromState = location.state as { product?: Product; pid?: string } | null;

  // For debugging, log what IDs we have available
  console.log('🔍 Available IDs:', {
    fromParams: productId,
    fromState: productFromState?.pid,
  });

  const [product, setProduct] = useState<Product | null>(productFromState?.product || null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        // Prefer a full product object passed in state — avoids extra API call
        if (productFromState?.product) {
          console.log('ℹ️ Using product from location.state, skipping API call');
          setProduct(productFromState.product);
          setReviews([]);
          return;
        }

        // Try to get the ID from MongoDB _id first, then ProductID, then pid from state, then URL param
        const effectiveId =
          productFromState?.product?._id ||
          productFromState?.product?.ProductID ||
          productFromState?.pid ||
          productId;

        console.log('🔍 Product detail page - ID resolution:', {
          fromState: {
            mongoId: productFromState?.product?._id,
            productId: productFromState?.product?.ProductID,
            pid: productFromState?.pid,
          },
          fromURL: productId,
          effectiveId,
        });

        if (!effectiveId) {
          console.error('❌ No product ID found');
          setError('Không tìm thấy sản phẩm');
          return;
        }

        // If the id looks like a MongoDB ObjectId (24 hex chars), call detail endpoint directly.
        const isObjectId = /^[a-fA-F0-9]{24}$/.test(effectiveId);

        if (isObjectId) {
          console.log('🟢 Detected ObjectId, calling getProductById with', effectiveId);
          const productData = await getProductById(effectiveId);
          setProduct(productData);
          setReviews([]);
          return;
        }

        // Otherwise, try to find the product by ProductID/_id in the product list first.
        console.log('🔎 ID is not an ObjectId; searching product list for matching ProductID');
        try {
          const all = await getProducts();
          const found = all.find((p) => p._id === effectiveId || p.ProductID === effectiveId);
          if (found) {
            console.log('✅ Found product in list by ProductID/_id, using local copy');
            setProduct(found);
            setReviews([]);
            return;
          }
        } catch (err) {
          console.warn('⚠️ Could not fetch product list for fallback search', err);
        }

        // As a last resort, try the detail endpoint with the given id (backend may accept non-ObjectId keys)
        console.log('⚠️ Falling back to getProductById with non-ObjectId id:', effectiveId);
        const productData = await getProductById(effectiveId);
        setProduct(productData);
        setReviews([]);
      } catch (error: any) {
        console.error('❌ Error fetching product details:', error);
        if (error.response?.status === 404) {
          setError('Không tìm thấy sản phẩm');
        } else if (error.response?.data?.message) {
          setError(error.response.data.message);
        } else if (error.message) {
          setError(error.message);
        } else {
          setError('Có lỗi xảy ra khi tải thông tin sản phẩm. Vui lòng thử lại sau.');
        }
      } finally {
        setLoading(false);
      }
    };

    // Always fetch when the component mounts or when productId/location state changes
    if (productId || productFromState?.pid) {
      fetchProductDetails();
    }
  }, [productId, productFromState]);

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

  const price = product.price ?? product.Price ?? 0;
  const originalPrice = product.originalPrice ?? product.OriginalPrice ?? null;
  const discountPercent = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
  const stock = product.stock ?? product.Stock ?? 0;
  const productName = product.productName || product.ProductName || '';
  const description = product.description || product.Description || '';
  const image = product.image || product.Image || null;
  const rating = product.rating ?? product.Rating ?? 0;
  const reviewCount = product.reviewCount ?? product.ReviewCount ?? 0;
  const isNew = product.isNew ?? product.IsNew ?? false;
  const brandName = product.brand?.name || product.BrandName || product.Brand || '';
  const categoryName = product.category?.name || product.CategoryName || '';

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, Math.min(stock, prev + delta)));
  };

  return (
    <div className='min-h-screen py-8 bg-gray-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='bg-white rounded-lg shadow-lg overflow-hidden'>
          <div className='grid grid-cols-1 md:grid-cols-2'>
            {/* Product Image */}
            <div className='p-6 bg-white'>
              <div className='relative aspect-square rounded-lg bg-gray-100 overflow-hidden'>
                <img
                  src={image || '/placeholder.png'}
                  alt={productName}
                  className='w-full h-full object-cover'
                />
                {isNew && (
                  <span className='absolute top-4 left-4 bg-green-500 text-white px-2 py-1 text-sm rounded'>
                    Mới
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className='absolute top-4 right-4 bg-red-500 text-white px-2 py-1 text-sm rounded'>
                    -{discountPercent}%
                  </span>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className='p-6 sm:p-8'>
              <div className='mb-6'>
                <h1 className='text-2xl font-bold text-gray-900 mb-2'>{productName}</h1>
                <div className='flex items-center gap-2 mb-4'>
                  <div className='flex items-center'>
                    {[...Array(5)].map((_, index) => (
                      <span
                        key={index}
                        className={`text-lg ${
                          index < Math.floor(rating)
                            ? 'text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className='text-sm text-gray-600'>
                    ({reviewCount} đánh giá)
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className='mb-6'>
                <div className='flex items-baseline gap-2'>
                  <span className='text-3xl font-bold text-gray-900'>
                    {price.toLocaleString('vi-VN')}₫
                  </span>
                  {originalPrice && (
                    <span className='text-xl text-gray-500 line-through'>
                      {originalPrice.toLocaleString('vi-VN')}₫
                    </span>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className='mb-6'>
                <h3 className='text-sm text-gray-600 mb-2'>Mô tả sản phẩm</h3>
                <p className='text-gray-700'>{description}</p>
              </div>

              {/* Product Meta */}
              <div className='space-y-3 mb-6'>
                <div className='flex items-center'>
                  <span className='text-sm text-gray-600 w-24'>Thương hiệu:</span>
                  <span className='text-sm font-medium'>{brandName}</span>
                </div>
                <div className='flex items-center'>
                  <span className='text-sm text-gray-600 w-24'>Danh mục:</span>
                  <span className='text-sm font-medium'>{categoryName}</span>
                </div>
                <div className='flex items-center'>
                  <span className='text-sm text-gray-600 w-24'>Tình trạng:</span>
                  <span
                    className={`text-sm font-medium ${
                      stock > 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {stock > 0 ? `Còn ${stock} sản phẩm` : 'Hết hàng'}
                  </span>
                </div>
              </div>

              {/* Add to Cart */}
              <div className='space-y-4'>
                <div className='flex items-center gap-4'>
                  <span className='text-sm text-gray-600'>Số lượng:</span>
                  <div className='flex items-center border rounded-md'>
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className='px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50'
                    >
                      −
                    </button>
                    <span className='w-12 text-center border-x'>{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= stock}
                      className='px-3 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50'
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => addToCart(product, quantity)}
                  disabled={stock === 0}
                  className='w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
                >
                  <span>🛒</span>
                  Thêm vào giỏ hàng
                </button>
              </div>

              {/* Features */}
              <div className='grid grid-cols-3 gap-4 mt-8'>
                <div className='text-center p-3 bg-gray-50 rounded-lg'>
                  <span className='block text-xl mb-1'>🚚</span>
                  <span className='text-sm font-medium'>Giao hàng nhanh</span>
                  <span className='text-xs text-gray-500 block'>2-3 ngày</span>
                </div>
                <div className='text-center p-3 bg-gray-50 rounded-lg'>
                  <span className='block text-xl mb-1'>🛡️</span>
                  <span className='text-sm font-medium'>Bảo hành</span>
                  <span className='text-xs text-gray-500 block'>12 tháng</span>
                </div>
                <div className='text-center p-3 bg-gray-50 rounded-lg'>
                  <span className='block text-xl mb-1'>🔄</span>
                  <span className='text-sm font-medium'>Đổi trả</span>
                  <span className='text-xs text-gray-500 block'>7 ngày</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className='border-t'>
            <div className='p-6'>
              <div className='border-b border-gray-200'>
                <nav className='flex -mb-px'>
                  <button
                    onClick={() => setActiveTab('description')}
                    className={`mr-8 py-4 text-sm font-medium border-b-2 ${
                      activeTab === 'description'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Mô tả chi tiết
                  </button>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className={`py-4 text-sm font-medium border-b-2 ${
                      activeTab === 'reviews'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Đánh giá ({reviews.length})
                  </button>
                </nav>
              </div>

              <div className='mt-6'>
                {activeTab === 'description' ? (
                  <div className='prose max-w-none'>
                    <div className='mb-8'>
                      <h3 className='text-lg font-semibold mb-4'>Thông tin chi tiết</h3>
                      <p className='text-gray-600 leading-relaxed'>{description}</p>
                    </div>
                    <div>
                      <h4 className='text-lg font-semibold mb-4'>Đặc điểm nổi bật</h4>
                      <ul className='space-y-2 list-disc list-inside text-gray-600'>
                        <li>Chất lượng cao cấp, được kiểm định nghiêm ngặt</li>
                        <li>Thiết kế hiện đại, phù hợp với xu hướng</li>
                        <li>Bảo hành chính hãng 12 tháng</li>
                        <li>Giao hàng nhanh chóng toàn quốc</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className='space-y-6'>
                    {reviews.length > 0 ? (
                      reviews.map((review) => (
                        <div key={review.ReviewID} className='border rounded-lg p-4'>
                          <div className='flex items-start gap-4'>
                            <div className='flex-1'>
                              <div className='flex items-center justify-between mb-2'>
                                <h4 className='font-medium'>{review.UserName}</h4>
                                <span className='text-sm text-gray-500'>
                                  {new Date(review.CreatedAt).toLocaleDateString('vi-VN')}
                                </span>
                              </div>
                              <div className='flex items-center mb-2'>
                                {[...Array(5)].map((_, index) => (
                                  <span
                                    key={index}
                                    className={`text-lg ${
                                      index < review.Rating ? 'text-yellow-400' : 'text-gray-300'
                                    }`}
                                  >
                                    ★
                                  </span>
                                ))}
                              </div>
                              {/* <p className='text-gray-600'>{review.Comment}</p> */}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className='text-center text-gray-500 py-8'>
                        Chưa có đánh giá nào cho sản phẩm này
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
