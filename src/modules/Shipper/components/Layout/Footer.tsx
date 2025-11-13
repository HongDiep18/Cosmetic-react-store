import { useNavigate } from 'react-router-dom';
import { useAuth } from '~/modules/Auth/hooks/useAuth';

export function ShipperFooter() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const getInitial = () => {
    const email = user?.email;
    const name = user?.profile?.fullName;
    if (email) return email.charAt(0).toUpperCase();
    if (name) return name.charAt(0).toUpperCase();
    return 'A';
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      // ignore
    }
    navigate('/auth');
  };

  return (
    <div className='container mx-auto px-4 py-6'>
      <div className='p-4 border-t border-border'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-full bg-primary flex items-center justify-center text-background font-bold'>
            {getInitial()}
          </div>
          <div className='text-sm flex-1'>
            <p className='font-medium'>{user?.profile?.fullName || 'Shipper'}</p>
            <p className='text-foreground-muted text-xs truncate'>
              {user?.email || 'shipper@example.com'}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className='w-full mt-4 px-3 py-2 text-sm text-white bg-pink-600 hover:bg-pink-700 rounded transition-colors'
        >
          Đăng xuất
        </button>
      </div>

      <div className='text-center text-gray-500 text-sm mt-4'>
        <p>&copy; 2025 Shipper Portal. Cosmetic HD Shop.</p>
      </div>
    </div>
  );
}
