import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const banners = [
  {
    id: 1,
    title: 'Bộ sưu tập mùa hè 2024',
    subtitle: 'Giảm giá lên đến 50%',
    image: '/summer-fashion-collection.png',
    cta: 'Mua ngay',
    link: '/products?category=summer',
  },
  {
    id: 2,
    title: 'Công nghệ mới nhất',
    subtitle: 'Đồng hồ thông minh & Phụ kiện',
    image: '/modern-smartwatch-technology.jpg',
    cta: 'Khám phá',
    link: '/products?category=electronics',
  },
  {
    id: 3,
    title: 'Thời trang cao cấp',
    subtitle: 'Phong cách sang trọng cho bạn',
    image: '/luxury-fashion-style.jpg',
    cta: 'Xem thêm',
    link: '/products?category=fashion',
  },
];

export function HeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <div className='relative w-full h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden bg-gray-200'>
      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute inset-0 transition-opacity duration-500 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={banner.image || ''}
            alt={banner.title}
            className='w-full h-full object-cover'
            loading={index === 0 ? 'eager' : 'lazy'}
          />
          <div className='absolute inset-0 bg-gradient-to-r from-black/60 to-transparent' />
          <div className='absolute inset-0 flex items-center'>
            <div className='container mx-auto px-4'>
              <div className='max-w-xl space-y-4 text-white'>
                <h1 className='text-4xl md:text-5xl lg:text-6xl font-bold text-balance'>
                  {banner.title}
                </h1>
                <p className='text-lg md:text-xl text-balance'>{banner.subtitle}</p>
                <Link to={banner.link} className='inline-block mt-4'>
                  <button className='h-10 px-4 rounded-md bg-gray-900 text-white hover:bg-gray-800'>
                    {banner.cta}
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className='absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full transition-colors'
        aria-label='Previous slide'
      >
        ‹
      </button>
      <button
        onClick={nextSlide}
        className='absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full transition-colors'
        aria-label='Next slide'
      >
        ›
      </button>

      {/* Dots Indicator */}
      <div className='absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2'>
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
