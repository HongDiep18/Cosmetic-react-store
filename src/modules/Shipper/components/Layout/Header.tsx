import { Link } from 'react-router-dom';
import { useAuth } from '~/modules/Auth/hooks/useAuth';

export function ShipperHeader() {
  const { user, logout } = useAuth();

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

        <div className='flex items-center space-x-4'>
          {user && (
            <>
              {/* <span className='text-gray-600'>{user.name}</span> */}
              <button
                onClick={logout}
                className='px-4 py-2 text-sm text-white bg-pink-600 hover:bg-pink-700 rounded-md'
              >
                Đăng xuất
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
