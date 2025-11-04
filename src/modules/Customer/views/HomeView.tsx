// HomeView: index content for the customer layout

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '~/modules/Customer/api/products.api';
import { useCart } from '~/modules/Customer/context/CartContext';
import type { Product } from '~/types/product';

// Simple banner carousel used on the homepage hero section.
function BannerCarousel({ slides }: { slides: string[] }) {
  const [index, setIndex] = useState<number>(0);

  // Auto-advance every 5s
  useEffect(() => {
    if (!slides || slides.length <= 1) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 2000);
    return () => clearInterval(t);
  }, [slides]);

  if (!slides || slides.length === 0) {
    return (
      <div className='aspect-video md:aspect-[4/3] rounded-xl bg-white shadow-inner flex items-center justify-center'>
        <div className='text-center text-gray-500'>
          <div className='text-2xl font-semibold'>Chào mừng đến với cửa hàng</div>
          <div className='text-sm'>Khám phá các sản phẩm nổi bật của chúng tôi</div>
        </div>
      </div>
    );
  }

  return (
    <div className='relative aspect-video md:aspect-[4/3] rounded-xl overflow-hidden'>
      {slides.map((src, i) => (
        <img
          key={i}
          src={src}
          alt={`slide-${i}`}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
            i === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          loading='lazy'
        />
      ))}

      {/* overlay gradient */}
      <div className='absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none' />

      {/* indicators */}
      <div className='absolute left-1/2 -translate-x-1/2 bottom-3 flex gap-2'>
        {slides.map((_, i) => (
          <button
            key={i}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`w-2 h-2 rounded-full ${i === index ? 'bg-white' : 'bg-white/50'}`}
          />
        ))}
      </div>

      {/* prev / next */}
      {slides.length > 1 && (
        <>
          <button
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
            className='absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60'
            aria-label='Previous slide'
          >
            ‹
          </button>
          <button
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
            className='absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60'
            aria-label='Next slide'
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}

export default function HomeView() {
  const [mockProducts, setMockProducts] = useState<Product[]>([]);
  const [bannerSlides, setBannerSlides] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        console.log('🔄 HomeView: Fetching featured products...');
        const allProducts = await getProducts();
        // Chỉ lấy các sản phẩm có Status = "Active" và IsFeatured = true
        const featuredProducts = Array.isArray(allProducts)
          ? allProducts.filter((p: Product) => p?.Status === 'Active' && p?.IsFeatured === true)
          : [];
        console.log(
          `✅ HomeView: Loaded ${featuredProducts.length} featured products (Active + Featured)`,
        );
        setMockProducts(featuredProducts);
        // Use up to 5 featured product images for the banner carousel
        const slides = featuredProducts
          .map((p) => p.Image)
          .filter((src): src is string => typeof src === 'string' && src.length > 0)
          .slice(0, 5);
        setBannerSlides(slides);

        if (featuredProducts.length === 0) {
          console.warn('⚠️ HomeView: No featured products found');
        }
      } catch (error) {
        console.error('❌ HomeView: Error fetching products', error);
        setMockProducts([]);
        setErrorMsg('Không thể tải sản phẩm. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <>
      {loading && (
        <div className='container mx-auto px-4 py-6'>
          <p className='text-gray-600'>Đang tải dữ liệu...</p>
        </div>
      )}
      {!loading && errorMsg && (
        <div className='container mx-auto px-4 py-6'>
          <p className='text-red-600'>{errorMsg}</p>
        </div>
      )}
      <section className='bg-gradient-to-r from-pink-100 to-purple-100'>
        <div className='container mx-auto px-4 py-12 md:py-16 grid md:grid-cols-2 gap-8 items-center'>
          <div className='space-y-4'>
            <h1 className='text-3xl md:text-5xl font-bold text-gray-900'>
              Cửa hàng mỹ phẩm làm đẹp mỗi ngày
            </h1>
            <p className='text-gray-600'>
              Khám phá bộ sưu tập sản phẩm chăm sóc da, trang điểm và chăm sóc tóc.
            </p>
            <div className='flex gap-3'>
              <a
                href='/products'
                className='px-4 py-2 rounded-md bg-pink-600 text-white hover:bg-pink-700'
              >
                Mua ngay
              </a>
              <a href='/cart' className='px-4 py-2 rounded-md border hover:bg-white/60'>
                Xem giỏ hàng
              </a>
            </div>
          </div>
          <div className='relative'>
            {/* Banner carousel component (uses featured product images when available) */}
            <BannerCarousel slides={bannerSlides} />
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section id='products' className='container mx-auto px-4 py-12'>
        <div className='mb-6'>
          <h2 className='text-3xl md:text-4xl font-bold text-center'>Sản phẩm nổi bật</h2>
          <p className='text-gray-600 text-center'>Sản phẩm được yêu thích và bán chạy.</p>
        </div>

        {mockProducts.length > 0 ? (
          <>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
              {mockProducts
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map((p, idx) => {
                  // compute a stable id for key and navigation
                  const pid = p._id || p.ProductID || `guest-${currentPage}-${idx}`;
                  return (
                    <div
                      key={pid}
                      className='border rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow'
                    >
                      <div className='aspect-square bg-gray-100 relative'>
                        {p.Image ? (
                          <img
                            src={p.Image}
                            alt={p.ProductName}
                            className='w-full h-full object-cover'
                            loading='lazy'
                          />
                        ) : (
                          <div className='w-full h-full flex items-center justify-center bg-gray-200 text-gray-400'>
                            <span>Không có ảnh</span>
                          </div>
                        )}
                        {p.IsFeatured && (
                          <span className='absolute top-2 left-2 bg-pink-600 text-white text-xs px-2 py-0.5 rounded'>
                            Nổi bật
                          </span>
                        )}
                      </div>
                      <div className='p-4 space-y-2'>
                        <h3 className='font-semibold line-clamp-2'>{p.ProductName}</h3>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-lg font-bold text-pink-700'>
                            {p.Price.toLocaleString('vi-VN')}₫
                          </span>
                          {p.OriginalPrice && (
                            <span className='text-sm text-gray-500 line-through'>
                              {p.OriginalPrice.toLocaleString('vi-VN')}₫
                            </span>
                          )}
                        </div>

                        <div className='mt-3 flex gap-2'>
                          <button
                            onClick={() => addToCart(p, 1)}
                            className='flex-1 px-3 py-2 text-sm rounded-md bg-gray-900 text-white hover:bg-gray-800'
                          >
                            Thêm vào giỏ
                          </button>

                          <Link
                            to={`/products/${encodeURIComponent(pid)}`}
                            state={{ product: p, pid }}
                            className='flex-1 px-3 py-2 text-sm rounded-md bg-pink-600 text-white hover:bg-pink-700 text-center'
                          >
                            Xem chi tiết
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Pagination */}
            {Math.ceil(mockProducts.length / itemsPerPage) > 1 && (
              <div className='mt-8 flex justify-center gap-2'>
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className='px-4 py-2 border rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  Trước
                </button>
                {Array.from(
                  { length: Math.ceil(mockProducts.length / itemsPerPage) },
                  (_, i) => i + 1,
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 border rounded-md ${
                      currentPage === page
                        ? 'bg-pink-600 text-white border-pink-600'
                        : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(Math.ceil(mockProducts.length / itemsPerPage), p + 1),
                    )
                  }
                  disabled={currentPage >= Math.ceil(mockProducts.length / itemsPerPage)}
                  className='px-4 py-2 border rounded-md bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  Sau
                </button>
              </div>
            )}
          </>
        ) : (
          <div className='text-center py-12'>
            <p className='text-gray-600'>
              {loading ? 'Đang tải sản phẩm nổi bật...' : 'Hiện tại chưa có sản phẩm nổi bật nào.'}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
