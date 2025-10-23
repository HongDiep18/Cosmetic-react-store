import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '~/modules/Auth/hooks/useAuth';

export function Header() {
  const [cartCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <header className='sticky top-0 z-50 w-full border-b bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
      <div className='container mx-auto px-4'>
        <div className='flex h-16 items-center justify-between gap-4'>
          {/* Logo */}
          <Link to='/' className='flex items-center gap-2'>
            <div className='flex h-8 w-8 items-center justify-center rounded-md bg-gray-900'>
              <span className='text-lg font-bold text-white'>S</span>
            </div>
            <span className='text-xl font-bold'>Cosmetic HD Shop</span>
          </Link>

          {/* Navigation - Desktop */}
          <nav className='hidden md:flex items-center gap-6'>
            <Link to='/' className='text-sm font-medium hover:text-pink-700 transition-colors'>
              Trang chủ
            </Link>
            <Link
              to='/products'
              className='text-sm font-medium hover:text-pink-700 transition-colors'
            >
              Sản phẩm
            </Link>
            <Link to='/about' className='text-sm font-medium hover:text-pink-700 transition-colors'>
              Giới thiệu
            </Link>
          </nav>

          {/* Search Bar */}
          <div className='hidden md:flex flex-1 max-w-md'>
            <form className='relative w-full' onSubmit={handleSearchSubmit}>
              <span className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-500'>🔍</span>
              <input
                type='search'
                placeholder='Tìm kiếm sản phẩm...'
                className='pl-9 w-full h-9 border rounded-md px-3'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                type='submit'
                className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'
              >
                🔍
              </button>
            </form>
          </div>

          {/* Actions */}
          <div className='flex items-center gap-2'>
            {/* Cart */}
            <Link
              to='/cart'
              className='relative inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-gray-100'
            >
              <span aria-hidden>🛒</span>
              {cartCount > 0 && (
                <span className='absolute -right-1 -top-1 h-5 min-w-5 px-1 rounded-full bg-red-600 text-white text-[11px] leading-5 text-center'>
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {token ? (
              <div className='relative'>
                <details className='[&_summary::-webkit-details-marker]:hidden'>
                  <summary className='inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-gray-100 cursor-pointer'>
                    <span aria-hidden>👤</span>
                  </summary>
                  <div className='absolute right-0 mt-2 w-44 rounded-md border bg-white shadow p-1'>
<<<<<<< HEAD
                    {user?.FullName && (
                      <div className='px-3 py-2 text-sm text-gray-600'>
                        Xin chào, {user.FullName}
=======
                    {user?.full_name && (
                      <div className='px-3 py-2 text-sm text-gray-600'>
                        Xin chào, {user.full_name}
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
                      </div>
                    )}
                    <Link to='/profile' className='block px-3 py-2 rounded hover:bg-gray-100'>
                      Trang cá nhân
                    </Link>
                    <Link
                      to='/profile?tab=orders'
                      className='block px-3 py-2 rounded hover:bg-gray-100'
                    >
                      Đơn hàng
                    </Link>
                    <button
                      onClick={() => {
                        void logout();
                      }}
                      className='w-full text-left px-3 py-2 rounded hover:bg-gray-100'
                    >
                      Đăng xuất
                    </button>
                  </div>
                </details>
              </div>
            ) : (
              <div className='hidden md:flex items-center gap-2'>
                <Link to='/auth' className='h-9 px-3 rounded-md border bg-white'>
                  Đăng nhập
                </Link>
                <Link
                  to='/auth?mode=register'
                  className='h-9 px-3 rounded-md bg-gray-900 text-white'
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile Menu */}
            <details className='relative md:hidden'>
              <summary className='inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-gray-100 cursor-pointer'>
                ☰
              </summary>
              <div className='absolute right-0 mt-2 w-48 rounded-md border bg-white shadow p-1'>
                <Link to='/' className='block px-3 py-2 rounded hover:bg-gray-100'>
                  Trang chủ
                </Link>
                <Link to='/products' className='block px-3 py-2 rounded hover:bg-gray-100'>
                  Sản phẩm
                </Link>
                <Link to='/about' className='block px-3 py-2 rounded hover:bg-gray-100'>
                  Giới thiệu
                </Link>
                {!token && (
                  <div>
                    <Link to='/auth' className='block px-3 py-2 rounded hover:bg-gray-100'>
                      Đăng nhập
                    </Link>
                    <Link
                      to='/auth?mode=register'
                      className='block px-3 py-2 rounded hover:bg-gray-100'
                    >
                      Đăng ký
                    </Link>
                  </div>
                )}
              </div>
            </details>
          </div>
        </div>

        {/* Mobile Search */}
        <div className='md:hidden pb-4'>
          <form className='relative w-full' onSubmit={handleSearchSubmit}>
            <span className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-500'>🔍</span>
            <input
              type='search'
              placeholder='Tìm kiếm sản phẩm...'
              className='pl-9 w-full h-9 border rounded-md px-3'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type='submit' className='hidden'>
              🔍
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
