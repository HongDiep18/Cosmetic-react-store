import { Link } from 'react-router-dom';
import { mockProducts } from '~/data/mockData';
import { Header } from '~/components/Layout/Header';
import { Footer } from '~/components/Layout/Footer';

function CustomerPage() {
  return (
    <div className='min-h-screen flex flex-col'>
      <header className='sticky top-0 z-10 border-b bg-white/80 backdrop-blur'>
        <Header />
      </header>

      <main className='flex-1'>
        <section className='bg-gradient-to-r from-pink-100 to-purple-100'>
          <div className='container mx-auto px-4 py-12 md:py-16 grid md:grid-cols-2 gap-8 items-center'>
            <div className='space-y-4'>
              <h1 className='text-3xl md:text-5xl font-extrabold text-gray-900'>
                Cửa hàng mỹ phẩm đẹp mỗi ngày
              </h1>
              <p className='text-gray-600'>
                Khám phá bộ sưu tập sản phẩm chăm sóc da, trang điểm và chăm sóc tóc.
              </p>
              <div className='flex gap-3'>
                <a
                  // href='#products'
                  href='/'
                  className='px-4 py-2 rounded-md bg-pink-600 text-white hover:bg-pink-700'
                >
                  Mua ngay
                </a>
                {/* nthd */}
                {/* <Link to='/cart' className='px-4 py-2 rounded-md border hover:bg-white/60'>
                  Xem giỏ hàng
                </Link> */}
                <Link to='' className='px-4 py-2 rounded-md border hover:bg-white/60'>
                  Xem giỏ hàng
                </Link>
              </div>
            </div>
            <div className='relative'>
              <div className='aspect-video md:aspect-[4/3] rounded-xl bg-white shadow-inner' />
            </div>
          </div>
        </section>

        {/* Featured products */}
        <section id='products' className='container mx-auto px-4 py-12'>
          <div className='mb-6'>
            <h2 className='text-2xl md:text-3xl font-bold'>Sản phẩm nổi bật</h2>
            <p className='text-gray-600'>Sản phẩm được yêu thích và bán chạy.</p>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
            {mockProducts.slice(0, 6).map((p) => (
              <div
                key={p.ProductID}
                className='border rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow'
              >
                <div className='aspect-square bg-gray-100'>
                  <img
                    src={p.Image || ''}
                    alt={p.ProductName}
                    className='w-full h-full object-cover'
                    loading='lazy'
                  />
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
                  <button className='mt-2 w-full px-3 py-2 text-sm rounded-md bg-gray-900 text-white hover:bg-gray-800'>
                    Thêm vào giỏ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className='border-t'>
        <Footer />
      </footer>
    </div>
  );
}

export default CustomerPage;
