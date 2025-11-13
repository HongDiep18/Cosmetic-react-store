import type React from 'react';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// import { mockProducts } from '~/data/mockData';
// import type { CartItem } from '~/types/product';
import { apiMe } from '~/modules/Auth/api/auth.api';
import { createOrder, createPayment } from '~/modules/Customer/api/payments.api';
import { updateProductStock } from '~/modules/Customer/api/products.api';
import type { CreateOrderPayload, CreatePaymentPayload } from '~/modules/Customer/api/payments.api';
import { useCart } from '~/modules/Customer/context/CartContext';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [cartItems, setCartItems] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    FullName: '',
    Phone: '',
    Email: '',
    Address: '',
    Note: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank'>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shippingFee = 30000;
  const subtotal = cartItems.reduce((sum, item) => sum + item.Product.Price * item.Quantity, 0);
  const total = subtotal + shippingFee;

  // 🔹 Lấy thông tin user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await apiMe();
        setFormData({
          FullName: user.profile?.fullName || '',
          Phone: user.profile?.phone || '',
          Email: user.email || '',
          Address: user.profile?.address || '',
          Note: '',
        });
      } catch (err) {
        console.error('❌ Lỗi lấy thông tin user:', err);
      }
    };
    fetchUser();
  }, []);

  // 🔹 Lấy giỏ hàng từ localStorage
  useEffect(() => {
    const storedCart = localStorage.getItem('cosmetic_cart');
    if (storedCart) {
      try {
        setCartItems(JSON.parse(storedCart));
      } catch (e) {
        console.error('Giỏ hàng lỗi định dạng:', e);
      }
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 🔹 Xử lý thanh toán
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1️⃣ Tạo đơn hàng
      const orderPayload: CreateOrderPayload = {
        ShippingAddress: formData.Address,
        Note: formData.Note,
        Items: cartItems.map((item) => ({
          ProductID: item.Product.ProductID,

          Quantity: item.Quantity,
          Price: item.Product.Price,
        })),
      };

      console.log('orderPayload-------------->', orderPayload);
      const order = await createOrder(orderPayload);
      console.log('✅ Order created:', order);

      // 2️⃣ Tạo thanh toán
      const paymentPayload: CreatePaymentPayload = {
        OrderID: (order as any)._id || (order as any).id,
        PaymentMethod: paymentMethod === 'cod' ? 'COD' : 'Bank Transfer',
        Amount: order.TotalAmount,
      };

      console.log('paymentPayload-------------->', paymentPayload);
      const payment = await createPayment(paymentPayload);
      console.log('✅ Payment created:', payment);

      // 3️⃣ Trừ tồn kho
      for (const item of cartItems) {
        const newStock = item.Product.Stock - item.Quantity;
        await updateProductStock(item.Product.ProductID, newStock);
      }

      // 🧹 Xóa giỏ hàng & chuyển hướng
      clearCart();
      const newOrderId = (order as any)._id || (order as any).id || '';
      // If we have an order id, redirect to the dedicated order-success page so user sees status
      if (newOrderId) {
        navigate(`/order-success/${encodeURIComponent(newOrderId)}`);
      } else {
        navigate('/profile?tab=orders&success=true');
      }
    } catch (err) {
      console.error('❌ Lỗi khi đặt hàng:', err);
      alert('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className='min-h-screen py-8 bg-gray-50'>
      <div className='container mx-auto px-4'>
        <h1 className='text-3xl md:text-4xl font-bold mb-8'>Thanh toán</h1>

        <form onSubmit={handleSubmit}>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            <div className='lg:col-span-2 space-y-6'>
              {/* Thông tin giao hàng */}
              <div className='border rounded-lg bg-white'>
                <div className='px-6 pt-6 font-semibold'>Thông tin giao hàng</div>
                <div className='p-6 space-y-4'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div className='space-y-2'>
                      <label htmlFor='fullName' className='text-sm'>
                        Họ và tên <span className='text-red-600'>*</span>
                      </label>
                      <input
                        id='fullName'
                        name='fullName'
                        className='w-full h-9 px-3 border rounded-md'
                        value={formData.FullName}
                        readOnly
                        onChange={handleInputChange}
                        placeholder='Nguyễn Văn A'
                        required
                      />
                    </div>
                    <div className='space-y-2'>
                      <label htmlFor='phone' className='text-sm'>
                        Số điện thoại <span className='text-red-600'>*</span>
                      </label>
                      <input
                        id='phone'
                        name='Phone'
                        type='tel'
                        readOnly
                        className='w-full h-9 px-3 border rounded-md'
                        value={formData.Phone}
                        onChange={handleInputChange}
                        placeholder='0912345678'
                        required
                      />
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label htmlFor='email' className='text-sm'>
                      Email
                    </label>
                    <input
                      id='email'
                      name='Email'
                      type='email'
                      readOnly
                      className='w-full h-9 px-3 border rounded-md'
                      value={formData.Email}
                      onChange={handleInputChange}
                      placeholder='email@example.com'
                    />
                  </div>

                  <div className='space-y-2'>
                    <label htmlFor='address' className='text-sm'>
                      Địa chỉ giao hàng <span className='text-red-600'>*</span>
                    </label>
                    <textarea
                      id='address'
                      name='Address'
                      readOnly
                      className='w-full px-3 py-2 border rounded-md'
                      value={formData.Address}
                      onChange={handleInputChange}
                      placeholder='Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố'
                      rows={3}
                      required
                    />
                  </div>

                  <div className='space-y-2'>
                    <label htmlFor='note' className='text-sm'>
                      Ghi chú đơn hàng (tùy chọn)
                    </label>
                    <textarea
                      id='Note'
                      name='Note'
                      className='w-full px-3 py-2 border rounded-md'
                      value={formData.Note}
                      onChange={handleInputChange}
                      placeholder='Ghi chú về đơn hàng, ví dụ: thời gian hay chỉ dẫn địa điểm giao hàng chi tiết hơn'
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* Phương thức thanh toán */}
              <div className='border rounded-lg bg-white'>
                <div className='px-6 pt-6 font-semibold'>Phương thức thanh toán</div>
                <div className='p-6 space-y-3'>
                  <label className='flex items-start gap-3 p-3 border rounded-lg cursor-pointer'>
                    <input
                      type='radio'
                      name='payment'
                      value='cod'
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    <div>
                      <p className='font-medium'>Thanh toán khi nhận hàng (COD)</p>
                      <p className='text-sm text-gray-600'>
                        Thanh toán bằng tiền mặt khi nhận hàng
                      </p>
                    </div>
                  </label>

                  <label className='flex items-start gap-3 p-3 border rounded-lg cursor-pointer'>
                    <input
                      type='radio'
                      name='payment'
                      value='bank'
                      checked={paymentMethod === 'bank'}
                      onChange={() => setPaymentMethod('bank')}
                    />
                    <div>
                      <p className='font-medium'>Chuyển khoản ngân hàng</p>
                      <p className='text-sm text-gray-600'>
                        Chuyển khoản trực tiếp đến tài khoản ngân hàng
                      </p>
                    </div>
                  </label>

                  {paymentMethod === 'bank' && (
                    <div className='mt-2 p-4 bg-gray-50 rounded-lg space-y-2 text-sm'>
                      <p className='font-medium'>Thông tin chuyển khoản:</p>
                      <p>
                        <strong>Ngân hàng:</strong> Vietcombank
                      </p>
                      <p>
                        <strong>Số tài khoản:</strong> 1234567890
                      </p>
                      <p>
                        <strong>Chủ tài khoản:</strong> CONG TY COSMETIC HD SHOP
                      </p>
                      <p>
                        <strong>Nội dung:</strong> [Họ tên] [Số điện thoại]
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Chi tiết đơn hàng */}
            <div className='lg:col-span-1'>
              <div className='sticky top-20 border rounded-lg bg-white'>
                <div className='px-6 pt-6 font-semibold'>Đơn hàng của bạn</div>
                <div className='p-6 space-y-4'>
                  <div className='space-y-3'>
                    {cartItems.map((item) => (
                      <div key={item.Product.ProductID} className='flex gap-3'>
                        <div className='w-16 h-16 rounded-md overflow-hidden bg-gray-100 flex-shrink-0 relative'>
                          <img
                            src={item.Product.Image || ''}
                            alt={item.Product.ProductName}
                            className='w-full h-full object-cover'
                            loading='lazy'
                          />
                          <div className='absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs font-medium'>
                            {item.Quantity}
                          </div>
                        </div>
                        <div className='flex-1 min-w-0'>
                          <p className='font-medium text-sm line-clamp-2'>
                            {item.Product.ProductName}
                          </p>
                          <p className='text-sm text-gray-600'>
                            {item.Product.Price.toLocaleString('vi-VN')}₫ * {item.Quantity}
                          </p>
                        </div>
                        <div className='text-right flex-shrink-0'>
                          <p className='font-medium text-sm'>
                            {(item.Product.Price * item.Quantity).toLocaleString('vi-VN')}₫
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Price Summary */}
                  <div className='space-y-2'>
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
                    <span className='font-semibold'>Tổng cộng</span>
                    <span className='text-2xl font-bold text-pink-700'>
                      {total.toLocaleString('vi-VN')}₫
                    </span>
                  </div>

                  <button
                    type='submit'
                    className='w-full h-10 rounded-md bg-gray-900 text-white'
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng'}
                  </button>

                  <p className='text-xs text-gray-600 text-center'>
                    Bằng việc đặt hàng, bạn đồng ý với{' '}
                    <a href='/policy/terms' className='underline hover:text-pink-700'>
                      Điều khoản sử dụng
                    </a>{' '}
                    của chúng tôi
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
