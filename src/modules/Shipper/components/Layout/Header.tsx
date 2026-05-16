import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '~/modules/Auth/hooks/useAuth';
import { getShipperProfile } from '../../api/shipper.api';

interface ShipperProfile {
  name?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  vehicle_type?: string;
  license_plate?: string;
  employee_id?: string;
}

export function ShipperHeader() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ShipperProfile | null>(null);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getShipperProfile()
      .then(setProfile)
      .catch(() => setProfile(null));
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth');
    } catch {
      navigate('/auth');
    }
  };

  const displayName = profile?.full_name || profile?.name || 'Shipper';
  const initial = displayName.charAt(0).toUpperCase();

  const infoRows = [
    { label: 'Họ và tên', value: displayName },
    { label: 'Email', value: profile?.email },
    { label: 'Số điện thoại', value: profile?.phone },
    { label: 'Mã nhân viên', value: profile?.employee_id },
    { label: 'Phương tiện', value: profile?.vehicle_type },
    { label: 'Biển số xe', value: profile?.license_plate },
  ].filter((row) => row.value);

  return (
    <div className='container mx-auto px-4 py-3'>
      <div className='flex justify-between items-center'>
        {/* Logo */}
        <Link
          to='/shipper-management'
          className='flex items-center gap-2 text-xl font-bold text-pink-600 hover:text-pink-700 transition-colors'
        >
          <span className='flex h-8 w-8 items-center justify-center rounded-md bg-pink-600 text-white text-sm font-bold'>
            S
          </span>
          Shipper Portal
        </Link>

        {/* Right side */}
        <div className='flex items-center gap-3'>
          {/* Profile dropdown */}
          {profile && (
            <div className='relative' ref={dropdownRef}>
              <button
                onClick={() => setOpen((prev) => !prev)}
                className='flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 hover:border-pink-300 hover:bg-pink-50 transition-colors shadow-sm'
              >
                <div className='flex h-8 w-8 items-center justify-center rounded-full bg-pink-600 text-white text-sm font-semibold flex-shrink-0'>
                  {initial}
                </div>
                <div className='text-left leading-tight'>
                  <p className='text-sm font-semibold text-gray-800'>{displayName}</p>
                  {profile.email && (
                    <p className='text-xs text-gray-400'>{profile.email}</p>
                  )}
                </div>
                <svg
                  className={`ml-1 h-4 w-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
                </svg>
              </button>

              {open && (
                <div className='absolute right-0 mt-2 w-72 rounded-xl border border-gray-100 bg-white shadow-lg z-50 overflow-hidden'>
                  {/* Card header */}
                  <div className='flex items-center gap-3 bg-gradient-to-r from-pink-500 to-pink-600 px-4 py-4'>
                    <div className='flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white text-xl font-bold border-2 border-white/40'>
                      {initial}
                    </div>
                    <div>
                      <p className='font-semibold text-white'>{displayName}</p>
                      {profile.email && (
                        <p className='text-xs text-pink-100'>{profile.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Info rows */}
                  {infoRows.length > 0 && (
                    <div className='px-4 py-3 space-y-2'>
                      {infoRows.map((row) => (
                        <div key={row.label} className='flex justify-between text-sm'>
                          <span className='text-gray-400'>{row.label}</span>
                          <span className='font-medium text-gray-700'>{row.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Divider + logout */}
                  <div className='border-t px-4 py-3'>
                    <button
                      onClick={handleLogout}
                      className='w-full rounded-lg bg-pink-600 py-2 text-sm font-medium text-white hover:bg-pink-700 transition-colors'
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fallback logout when profile not loaded */}
          {!profile && (
            <button
              onClick={handleLogout}
              className='px-4 py-2 text-sm text-white bg-pink-600 hover:bg-pink-700 rounded-md transition-colors'
            >
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
