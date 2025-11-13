import { Link } from 'react-router-dom';

export function ShipperHeader() {
  // Header no longer contains profile/logout panel; moved to footer

  return (
    <div className='container mx-auto px-4 py-4'>
      <div className='flex justify-between items-center'>
        <div className='flex items-center space-x-8'>
          <Link to='/shipper-management' className='text-xl font-bold text-pink-600'>
            Shipper Portal
          </Link>
          <nav className='hidden md:flex space-x-4'>
            {/* <Link to='/shipper/deliveries' className='text-gray-600 hover:text-gray-900'>
              Đơn hàng
            </Link> */}
            {/* <Link to='/shipper/history' className='text-gray-600 hover:text-gray-900'>
              Lịch sử giao hàng
            </Link> */}
          </nav>
        </div>

        <div className='flex items-center space-x-4'>{/* Profile panel moved to footer */}</div>
      </div>
    </div>
  );
}
