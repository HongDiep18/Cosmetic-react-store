import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '~/modules/Auth/hooks/useAuth';

export function ShipperHeader() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      // Chuyển hướng tới trang đăng nhập/đăng ký
      navigate('/auth');
    } catch (error) {
      console.error('Logout failed:', error);
      // Vẫn chuyển hướng ngay cả khi đăng xuất thất bại
      navigate('/auth');
    }
  };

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
          <button
            onClick={handleLogout}
            className='px-4 py-2 text-sm text-white bg-pink-600 hover:bg-pink-700 rounded-md transition-colors'
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}
