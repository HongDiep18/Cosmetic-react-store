// import { useState, useMemo, useEffect } from 'react';
// import { ProductCard } from './ProductCard';
// import { ProductFilters, type FilterState } from './ProductFilter';
// import { useSearchParams } from 'react-router-dom';
// import { Product } from '~/types/product';
// import { getProducts } from '~/modules/Customer/api/products.api';
// export default function ProductsPage() {
//   const [filters, setFilters] = useState<FilterState>({
//     categories: [],
//     brands: [],
//     priceRange: [0, 3000000],
//   });
//   const [sortBy, setSortBy] = useState<string>('default');

//   // Load products from MongoDB.
//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [currentPage, setCurrentPage] = useState(1);
//   const itemsPerPage = 6;

//   const [searchParams] = useSearchParams();
//   const searchTerm = (searchParams.get('q') || '').trim().toLowerCase();

//   // Reset Page
//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm, filters, sortBy]);

//   // Fetch data from database
//   useEffect(() => {
//     const fetchProduct = async () => {
//       try {
//         setLoading(true);
//         console.log('🔄 ProductPage: Starting to fetch products...');
//         const list = await getProducts();
//         console.log(`✅ ProductPage: Loaded ${list.length} products`);
//         setProducts(list);

//         if (list.length === 0) {
//           console.warn('⚠️ ProductPage: No products found. Check API response or database.');
//         }
//       } catch (err) {
//         console.error('❌ ProductPage: Lỗi khi tải sản phẩm', err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchProduct();
//   }, []);
//   // Filter products
//   const filteredProducts = useMemo(() => {
//     return products.filter((product) => {
//       const categoryMatch =
//         filters.categories.length === 0 ||
//         (product.CategoryName && filters.categories.includes(product.CategoryName));
//       const brandMatch =
//         filters.brands.length === 0 || (product.Brand && filters.brands.includes(product.Brand));
//       const priceMatch =
//         product.Price >= filters.priceRange[0] && product.Price <= filters.priceRange[1];

//       const text = `${product.ProductName} ${product.Description ?? ''} ${product.Brand ?? ''} ${
//         product.CategoryName ?? ''
//       }`.toLowerCase();
//       const searchMatch = searchTerm === '' || text.includes(searchTerm);

//       return categoryMatch && brandMatch && priceMatch && searchMatch;
//     });
//   }, [filters, searchTerm, products]);

//   // Sort products
//   const sortedProducts = useMemo(() => {
//     const productsCopy = [...filteredProducts];
//     switch (sortBy) {
//       case 'price-asc':
//         return productsCopy.sort((a, b) => a.Price - b.Price);
//       case 'price-desc':
//         return productsCopy.sort((a, b) => b.Price - a.Price);
//       case 'newest':
//         return productsCopy.sort((a, b) => (b.IsNew ? 1 : 0) - (a.IsNew ? 1 : 0));
//       case 'rating':
//         return productsCopy.sort((a, b) => (b.Rating ?? 0) - (a.Rating ?? 0));
//       default:
//         return productsCopy;
//     }
//   }, [filteredProducts, sortBy]);

//   // Pagination
//   const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
//   const paginatedProducts = sortedProducts.slice(
//     (currentPage - 1) * itemsPerPage,
//     currentPage * itemsPerPage,
//   );

//   // Hiển thị loading
//   if (loading) {
//     return (
//       <div className='flex items-center justify-center h-screen'>
//         <p className='text-gray-600 text-lg'>Đang tải sản phẩm...</p>
//       </div>
//     );
//   }

//   return (
//     <div className='min-h-screen py-8'>
//       <div className='container mx-auto px-4'>
//         <div className='mb-8'>
//           <h1 className='text-3xl md:text-4xl font-bold mb-2'>Tất cả sản phẩm</h1>
//           <p className='text-gray-600'>
//             Khám phá bộ sưu tập đa dạng của chúng tôi
//             {searchTerm && (
//               <span className='ml-2'>
//                 - kết quả cho: <span className='font-medium'> &quot;{searchTerm}&quot;</span>
//               </span>
//             )}
//           </p>
//         </div>

//         <div className='flex flex-col lg:flex-row gap-8'>
//           <aside className='hidden lg:block w-64 flex-shrink-0'>
//             <div className='sticky top-20 border rounded-lg p-6 bg-white'>
//               <ProductFilters onFilterChange={setFilters} />
//             </div>
//           </aside>

//           <div className='flex-1'>
//             <div className='flex items-center justify-between mb-6 gap-4'>
//               <span className='text-sm text-gray-600'>
//                 Hiển thị {paginatedProducts.length} / {sortedProducts.length} sản phẩm
//               </span>

//               <select
//                 aria-label='...'
//                 value={sortBy}
//                 onChange={(e) => setSortBy(e.target.value)}
//                 className='border rounded-md h-9 px-3 bg-white'
//               >
//                 <option value='default'>Mặc định</option>
//                 <option value='price-asc'>Giá: Thấp đến cao</option>
//                 <option value='price-desc'>Giá: Cao đến thấp</option>
//                 <option value='newest'>Mới nhất</option>
//                 <option value='rating'>Đánh giá cao</option>
//               </select>
//             </div>

//             {paginatedProducts.length > 0 ? (
//               <>
//                 <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
//                   {paginatedProducts.map((product) => (
//                     <ProductCard key={product._id || product.ProductID} product={product} />
//                   ))}
//                 </div>

//                 {totalPages > 1 && (
//                   <div className='mt-12 flex justify-center gap-2'>
//                     <button
//                       onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                       disabled={currentPage === 1}
//                       className='px-3 h-9 border rounded-md bg-white disabled:opacity-50'
//                     >
//                       Trước
//                     </button>
//                     {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
//                       <button
//                         key={page}
//                         onClick={() => setCurrentPage(page)}
//                         className={`px-3 h-9 border rounded-md ${
//                           currentPage === page ? 'bg-gray-900 text-white' : 'bg-white'
//                         }`}
//                       >
//                         {page}
//                       </button>
//                     ))}
//                     <button
//                       onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
//                       disabled={currentPage === totalPages}
//                       className='px-3 h-9 border rounded-md bg-white disabled:opacity-50'
//                     >
//                       Sau
//                     </button>
//                   </div>
//                 )}
//               </>
//             ) : (
//               <div className='text-center py-12'>
//                 <p className='text-gray-600'>
//                   {searchTerm
//                     ? 'Không tìm thấy sản phẩm nào phù hợp với từ khóa của bạn.'
//                     : 'Không tìm thấy sản phẩm nào phù hợp với bộ lọc của bạn.'}
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Product } from '~/types/product';
import { getProducts } from '~/modules/Customer/api/products.api';
import { ProductFilters, type FilterState } from './ProductFilter';
import { useCart } from '~/modules/Customer/context/CartContext';

export default function ProductsPage() {
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    brands: [],
    priceRange: [0, 3000000],
  });
  const [sortBy, setSortBy] = useState<string>('default');

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [searchParams] = useSearchParams();
  const searchTerm = (searchParams.get('q') || '').trim().toLowerCase();
  const { addToCart } = useCart();

  // Reset page
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters, sortBy]);

  // Fetch data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        console.log('🔄 ProductPage: Fetching products...');
        const list = await getProducts();
        console.log(`✅ ProductPage: Loaded ${list.length} products`);
        setProducts(list);
      } catch (err) {
        console.error('❌ ProductPage: Lỗi khi tải sản phẩm', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, []);

  // Filter
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        filters.categories.length === 0 ||
        (product.CategoryName && filters.categories.includes(product.CategoryName));
      const brandMatch =
        filters.brands.length === 0 || (product.Brand && filters.brands.includes(product.Brand));
      const priceMatch =
        product.Price >= filters.priceRange[0] && product.Price <= filters.priceRange[1];

      const text = `${product.ProductName} ${product.Description ?? ''} ${product.Brand ?? ''} ${
        product.CategoryName ?? ''
      }`.toLowerCase();
      const searchMatch = searchTerm === '' || text.includes(searchTerm);

      return categoryMatch && brandMatch && priceMatch && searchMatch;
    });
  }, [filters, searchTerm, products]);

  // Sort
  const sortedProducts = useMemo(() => {
    const copy = [...filteredProducts];
    switch (sortBy) {
      case 'price-asc':
        return copy.sort((a, b) => a.Price - b.Price);
      case 'price-desc':
        return copy.sort((a, b) => b.Price - a.Price);
      case 'newest':
        return copy.sort((a, b) => (b.IsNew ? 1 : 0) - (a.IsNew ? 1 : 0));
      case 'rating':
        return copy.sort((a, b) => (b.Rating ?? 0) - (a.Rating ?? 0));
      default:
        return copy;
    }
  }, [filteredProducts, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  if (loading) {
    return (
      <div className='flex items-center justify-center h-screen'>
        <p className='text-gray-600 text-lg'>Đang tải sản phẩm...</p>
      </div>
    );
  }

  return (
    <div className='min-h-screen py-8'>
      <div className='container mx-auto px-4'>
        <div className='mb-8'>
          <h1 className='text-3xl md:text-4xl font-bold mb-2'>Tất cả sản phẩm</h1>
          <p className='text-gray-600'>
            Khám phá bộ sưu tập đa dạng của chúng tôi
            {searchTerm && (
              <span className='ml-2'>
                - kết quả cho: <span className='font-medium'>"{searchTerm}"</span>
              </span>
            )}
          </p>
        </div>

        <div className='flex flex-col lg:flex-row gap-8'>
          {/* Sidebar bộ lọc */}
          <aside className='hidden lg:block w-64 flex-shrink-0'>
            <div className='sticky top-20 border rounded-lg p-6 bg-white'>
              <ProductFilters onFilterChange={setFilters} />
            </div>
          </aside>

          {/* Danh sách sản phẩm */}
          <div className='flex-1'>
            <div className='flex items-center justify-between mb-6 gap-4'>
              <span className='text-sm text-gray-600'>
                Hiển thị {paginatedProducts.length} / {sortedProducts.length} sản phẩm
              </span>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className='border rounded-md h-9 px-3 bg-white'
              >
                <option value='default'>Mặc định</option>
                <option value='price-asc'>Giá: Thấp đến cao</option>
                <option value='price-desc'>Giá: Cao đến thấp</option>
                <option value='newest'>Mới nhất</option>
                <option value='rating'>Đánh giá cao</option>
              </select>
            </div>

            {paginatedProducts.length > 0 ? (
              <>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                  {paginatedProducts.map((p, idx) => {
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
                {totalPages > 1 && (
                  <div className='mt-12 flex justify-center gap-2'>
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className='px-3 h-9 border rounded-md bg-white disabled:opacity-50'
                    >
                      Trước
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 h-9 border rounded-md ${
                          currentPage === page ? 'bg-gray-900 text-white' : 'bg-white'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className='px-3 h-9 border rounded-md bg-white disabled:opacity-50'
                    >
                      Sau
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className='text-center py-12'>
                <p className='text-gray-600'>
                  {searchTerm
                    ? 'Không tìm thấy sản phẩm nào phù hợp với từ khóa của bạn.'
                    : 'Không tìm thấy sản phẩm nào phù hợp với bộ lọc của bạn.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
