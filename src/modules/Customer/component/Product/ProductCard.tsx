import { Link } from 'react-router-dom';
import type { Product } from '~/types/product';
import { useCart } from '../../context/CartContext';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  // Ensure we have a valid ID from the product data
  const pid = product._id || product.ProductID;
  if (!pid) {
    console.error('❌ Product missing ID:', product);
  }
  console.log('🔍 Product card ID:', pid);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (product.Stock <= 0) {
      return;
    }

    addToCart(product, 1);
  };
  const discountPercent = product.OriginalPrice
    ? Math.round(((product.OriginalPrice - product.Price) / product.OriginalPrice) * 100)
    : 0;

  return (
    <div
      className='group overflow-hidden transition-all hover:shadow-lg border rounded-lg bg-white'
      role='button'
      tabIndex={0}
      onClick={() => console.debug('[ProductCard] outer click product', pid)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          console.debug('[ProductCard] outer keyboard activate product', pid);
        }
      }}
    >
      <Link
        to={`/products/${pid}`}
        state={{ pid }}
        onClick={() => console.debug('[ProductCard] navigate to product', pid)}
      >
        <div className='relative aspect-square overflow-hidden bg-gray-100'>
          {product.Image ? (
            <img
              src={product.Image}
              alt={product.ProductName}
              className='w-full h-full object-cover transition-transform group-hover:scale-105'
              loading='lazy'
            />
          ) : (
            <div className='w-full h-full flex items-center justify-center bg-gray-200 text-gray-400'>
              <span>Không có ảnh</span>
            </div>
          )}
          {product.IsNew && (
            <span className='absolute top-2 left-2 bg-pink-600 text-white text-xs px-2 py-0.5 rounded'>
              Mới
            </span>
          )}
          {discountPercent > 0 && (
            <span className='absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded'>
              -{discountPercent}%
            </span>
          )}
        </div>
      </Link>

      <div className='p-4'>
        <Link
          to={`/products/${pid}`}
          state={{ pid }}
          onClick={() => console.debug('[ProductCard] navigate to product', pid)}
        >
          <h3 className='font-semibold text-base line-clamp-2 mb-2 hover:text-pink-700 transition-colors'>
            {product.ProductName}
          </h3>
        </Link>

        <div className='flex items-baseline gap-2'>
          <span className='text-lg font-bold'>{product.Price.toLocaleString('vi-VN')}₫</span>
          {product.OriginalPrice && (
            <span className='text-sm text-gray-500 line-through'>
              {product.OriginalPrice.toLocaleString('vi-VN')}₫
            </span>
          )}
        </div>
      </div>

      <div className='p-4 pt-0'>
        <button
          onClick={handleAddToCart}
          disabled={product.Stock <= 0}
          className='w-full px-3 py-2 text-sm rounded-md bg-gray-900 text-white hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed'
        >
          {product.Stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
        </button>
      </div>
    </div>
  );
}
