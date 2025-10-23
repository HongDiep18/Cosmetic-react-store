import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className='border-t bg-gray-50'>
      <div className='container mx-auto px-4 py-12'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-8'>
          {/* Company Info */}
          <div className='space-y-4'>
            <div className='flex items-center gap-2'>
              <div className='flex h-8 w-8 items-center justify-center rounded-md bg-gray-900'>
                <span className='text-lg font-bold text-white'>S</span>
              </div>
              <span className='text-xl font-bold'>Cosmetic HD Shop</span>
            </div>
            <p className='text-sm text-muted-foreground'>
              Nền tảng mua sắm trực tuyến hàng đầu với hàng ngàn sản phẩm chất lượng.
            </p>
            <div className='flex gap-4 text-gray-600'>
              <a
                href='https://facebook.com'
                target='_blank'
<<<<<<< HEAD
                rel='noopener noreferrer'
=======
                rel='noreferrer'
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
                className='hover:text-pink-700 transition-colors'
                aria-label='Facebook'
              >
                f
              </a>
              <a
                href='https://instagram.com'
                target='_blank'
<<<<<<< HEAD
                rel='noopener noreferrer'
=======
                rel='noreferrer'
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
                className='hover:text-pink-700 transition-colors'
                aria-label='Instagram'
              >
                ig
              </a>
              <a
                href='https://x.com'
                target='_blank'
<<<<<<< HEAD
                rel='noopener noreferrer'
=======
                rel='noreferrer'
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
                className='hover:text-pink-700 transition-colors'
                aria-label='Twitter'
              >
                x
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className='font-semibold mb-4'>Liên kết nhanh</h3>
            <ul className='space-y-2 text-sm'>
              <li>
                <Link
                  to='/about'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link
                  to='/products'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Sản phẩm
                </Link>
              </li>
              <li>
                <Link
                  to='/contact'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Liên hệ
                </Link>
              </li>
              <li>
                <Link
                  to='/faq'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Câu hỏi thường gặp
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className='font-semibold mb-4'>Chính sách</h3>
            <ul className='space-y-2 text-sm'>
              <li>
                <Link
                  to='/policy/shipping'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Chính sách vận chuyển
                </Link>
              </li>
              <li>
                <Link
                  to='/policy/return'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Chính sách đổi trả
                </Link>
              </li>
              <li>
                <Link
                  to='/policy/privacy'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link
                  to='/policy/terms'
                  className='text-muted-foreground hover:text-pink-700 transition-colors'
                >
                  Điều khoản sử dụng
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className='font-semibold mb-4'>Liên hệ</h3>
            <ul className='space-y-3 text-sm'>
              <li className='flex items-start gap-2'>
                <span className='h-4 w-4 mt-0.5 text-gray-600 flex-shrink-0'>📍</span>
                <span className='text-muted-foreground'>123 Đường ABC, Quận 1, TP.HCM</span>
              </li>
              <li className='flex items-center gap-2'>
                <span className='h-4 w-4 text-gray-600 flex-shrink-0'>📞</span>
                <span className='text-muted-foreground'>(028) 1234 5678</span>
              </li>
              <li className='flex items-center gap-2'>
                <span className='h-4 w-4 text-gray-600 flex-shrink-0'>✉️</span>
                <span className='text-muted-foreground'>support@cosmetichdshop.vn</span>
              </li>
            </ul>
          </div>
        </div>

        <div className='mt-8 pt-8 border-t text-center text-sm text-muted-foreground'>
          <p>&copy; {new Date().getFullYear()} Cosmetic HD Shop.</p>
        </div>
      </div>
    </footer>
  );
}
