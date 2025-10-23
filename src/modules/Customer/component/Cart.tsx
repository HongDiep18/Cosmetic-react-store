import { useState } from 'react';
import { Link } from 'react-router-dom';
import { mockProducts } from '~/data/mockData';
import type { CartItem } from '~/types/product';

export default function CartPage() {
  // Mock cart data - in real app this would come from state management or API
  const [cartItems, setCartItems] = useState<CartItem[]>([
    { Product: mockProducts[0], Quantity: 2 },
    { Product: mockProducts[1], Quantity: 1 },
    { Product: mockProducts[5], Quantity: 1 },
  ]);

  const shippingFee = 30000;
  const subtotal = cartItems.reduce((sum, item) => sum + item.Product.Price * item.Quantity, 0);
  const total = subtotal + shippingFee;

  const updateQuantity = (productId: string, delta: number) => {
    setCartItems((items) =>
      items.map((item) => {
        if (item.Product.ProductID === productId) {
          const newQuantity = Math.max(1, Math.min(item.Product.Stock, item.Quantity + delta));
          return { ...item, Quantity: newQuantity };
        }
        return item;
      }),
    );
  };

  const removeItem = (productId: string) => {
    setCartItems((items) => items.filter((item) => item.Product.ProductID !== productId));
  };

  if (cartItems.length === 0) {
    return (
      <div className='min-h-screen py-12'>
        <div className='container mx-auto px-4'>
          <div className='max-w-md mx-auto text-center space-y-6'>
            <div className='space-y-2'>
              <h2 className='text-2xl font-bold'>Giỏ hàng trống</h2>
              <p className='text-gray-600'>Bạn chưa có sản phẩm nào trong giỏ hàng</p>
            </div>
            <Link
              to='/products'
              className='inline-block px-4 py-2 rounded-md bg-gray-900 text-white'
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen py-8'>
      <div className='container mx-auto px-4'>
        <h1 className='text-3xl md:text-4xl font-bold mb-8'>Giỏ hàng của bạn</h1>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          <div className='lg:col-span-2 space-y-4'>
            {cartItems.map((item) => (
              <div key={item.Product.ProductID} className='border rounded-lg p-4 md:p-6 bg-white'>
                <div className='flex gap-4'>
                  <Link to={`/products/${item.Product.ProductID}`} className='flex-shrink-0'>
                    <div className='w-24 h-24 md:w-32 md:h-32 rounded-lg overflow-hidden bg-gray-100'>
                      <img
                        src={item.Product.Image || ''}
                        alt={item.Product.ProductName}
                        className='w-full h-full object-cover'
                        loading='lazy'
                      />
                    </div>
                  </Link>

                  <div className='flex-1 min-w-0'>
                    <div className='flex justify-between gap-4 mb-2'>
                      <Link to={`/products/${item.Product.ProductID}`}>
                        <h3 className='font-semibold text-base md:text-lg hover:text-pink-700 transition-colors line-clamp-2'>
                          {item.Product.ProductName}
                        </h3>
                      </Link>
                      <button
                        onClick={() => removeItem(item.Product.ProductID)}
                        className='flex-shrink-0 text-sm underline'
                      >
                        Xóa
                      </button>
                    </div>

                    <p className='text-sm text-gray-600 mb-3'>{item.Product.Brand}</p>

                    <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                      <div className='flex items-center border rounded-md w-fit'>
                        <button
                          onClick={() => updateQuantity(item.Product.ProductID, -1)}
                          disabled={item.Quantity <= 1}
                          className='h-8 w-8'
                        >
                          -
                        </button>
                        <span className='w-12 text-center font-medium text-sm'>
                          {item.Quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.Product.ProductID, 1)}
                          disabled={item.Quantity >= item.Product.Stock}
                          className='h-8 w-8'
                        >
                          +
                        </button>
                      </div>

                      <div className='text-right'>
                        <p className='text-lg md:text-xl font-bold'>
                          {(item.Product.Price * item.Quantity).toLocaleString('vi-VN')}₫
                        </p>
                        <p className='text-sm text-gray-600'>
                          {item.Product.Price.toLocaleString('vi-VN')}₫ / sản phẩm
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className='lg:col-span-1'>
            <div className='sticky top-20 border rounded-lg p-6 bg-white space-y-4'>
              <h2 className='text-xl font-bold'>Tóm tắt đơn hàng</h2>

              <div className='space-y-3'>
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-600'>Tạm tính</span>
                  <span className='font-medium'>{subtotal.toLocaleString('vi-VN')}₫</span>
                </div>
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-600'>Phí vận chuyển</span>
                  <span className='font-medium'>{shippingFee.toLocaleString('vi-VN')}₫</span>
                </div>
              </div>

              <div className='flex justify-between items-center'>
                <span className='text-lg font-semibold'>Tổng cộng</span>
                <span className='text-2xl font-bold text-pink-700'>
                  {total.toLocaleString('vi-VN')}
                </span>
              </div>

              <Link to='/checkout' className='block'>
                <button className='w-full h-10 rounded-md bg-gray-900 text-white'>
                  Tiến hành thanh toán
                </button>
              </Link>

              <Link to='/products' className='block'>
                <button className='w-full h-10 rounded-md border bg-white'>Tiếp tục mua sắm</button>
              </Link>

              <div className='pt-4 space-y-2 text-sm text-gray-600'>
                <p className='flex items-center gap-2'>
                  <span className='text-green-600'>✓</span>
                  Miễn phí đổi trả trong 7 ngày
                </p>
                <p className='flex items-center gap-2'>
                  <span className='text-green-600'>✓</span>
                  Giao hàng nhanh 2-3 ngày
                </p>
                <p className='flex items-center gap-2'>
                  <span className='text-green-600'>✓</span>
                  Thanh toán an toàn & bảo mật
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
