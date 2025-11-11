import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '~/modules/Auth/hooks/useAuth';

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth');
    } catch (error) {
      console.error('Logout failed:', error);
      navigate('/auth');
    }
  };

  const menuItems = [
    { to: '/admin', label: 'Bảng điều khiển', icon: '📊', end: true },
    { to: '/admin/orders', label: 'Quản lý Đơn hàng', icon: '📦' },
    { to: '/admin/products', label: 'Quản lý Sản phẩm', icon: '💄' },
    { to: '/admin/shipments', label: 'Quản lý Giao hàng', icon: '🚚' },
    { to: '/admin/accounts', label: 'Quản lý Tài khoản', icon: '👥' },
    // { to: '/admin/reviews', label: 'Quản lý Đánh giá', icon: '⭐' },
    { to: '/admin/reports', label: 'Báo cáo & Thống kê', icon: '📈' },
  ];

  // Get first letter of email or name for avatar
  const getInitial = () => {
    if (user?.Email) {
      return user.Email.charAt(0).toUpperCase();
    }
    return 'A';
  };

  // Get display name
  const getDisplayName = () => {
    return user?.FullName || 'Admin';
  };

  // Get display email
  const getDisplayEmail = () => {
    return user?.Email || 'admin@cosmetics.com';
  };

  return (
    <aside
      className={`${
        isCollapsed ? 'w-20' : 'w-64'
      } bg-surface border-r border-border transition-all duration-300 flex flex-col`}
    >
      {/* Logo */}
      <div className='p-6 border-b border-border flex items-center justify-between'>
        {!isCollapsed && <h1 className='text-xl font-bold text-primary'>Cosmetics Admin</h1>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className='p-2 hover:bg-surface-light rounded transition-colors'
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      {/* Menu Items */}
      <nav className='flex-1 p-4 space-y-2'>
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-4 py-3 rounded transition-colors ${
                isActive ? 'bg-primary text-background' : 'text-foreground hover:bg-surface-light'
              }`
            }
          >
            <span className='text-xl'>{item.icon}</span>
            {!isCollapsed && <span className='text-sm font-medium'>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className='p-4 border-t border-border'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-full bg-primary flex items-center justify-center text-background font-bold'>
            {getInitial()}
          </div>
          {!isCollapsed && (
            <div className='text-sm flex-1'>
              <p className='font-medium'>{getDisplayName()}</p>
              <p className='text-foreground-muted text-xs truncate'>{getDisplayEmail()}</p>
            </div>
          )}
        </div>
        {!isCollapsed && (
          <button
            onClick={handleLogout}
            className='w-full mt-4 px-3 py-2 text-sm text-white bg-pink-600 hover:bg-pink-700 rounded transition-colors'
          >
            Đăng xuất
          </button>
        )}
      </div>
    </aside>
  );
}
