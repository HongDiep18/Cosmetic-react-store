import type React from 'react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
<<<<<<< HEAD
import { Header } from '../../components/Layout/Header';
=======
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5

export default function AuthPage() {
  const { login, register, loading, error, token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const m = params.get('mode');
    if (m === 'register') setMode('register');
  }, [location.search]);

  useEffect(() => {
    if (token) {
      const from = (location.state as any)?.from?.pathname || '/profile';
      navigate(from, { replace: true });
    }
  }, [token, location.state, navigate]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
<<<<<<< HEAD
      await login({ Email: form.email, Password: form.password });
    } else {
      await register({
        Email: form.email,
        Password: form.password,
        FullName: form.fullName,
        Phone: form.phone,
        Address: form.address,
=======
      await login({ email: form.email, password: form.password });
    } else {
      await register({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        phone: form.phone,
        address: form.address,
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
      });
    }
  };

  return (
<<<<<<< HEAD
    <>
      <Header />
      <div className='min-h-screen flex items-center justify-center p-6'>
        <div className='w-full max-w-md border rounded-lg p-6 bg-white'>
          <div className='flex justify-between mb-4'>
            <button
              className={`px-3 py-1 rounded ${
                mode === 'login' ? 'bg-gray-900 text-white' : 'border'
              }`}
              onClick={() => setMode('login')}
            >
              Đăng nhập
            </button>
            <button
              className={`px-3 py-1 rounded ${
                mode === 'register' ? 'bg-gray-900 text-white' : 'border'
              }`}
              onClick={() => setMode('register')}
            >
              Đăng ký
            </button>
          </div>

          {error && <div className='mb-3 text-sm text-red-600'>{error}</div>}

          <form onSubmit={onSubmit} className='space-y-3'>
            <div className='space-y-2'>
              <label className='text-sm' htmlFor='auth-email'>
                Email
              </label>
              <input
                id='auth-email'
                className='w-full h-9 px-3 border rounded-md'
                type='email'
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm' htmlFor='auth-password'>
                Mật khẩu
              </label>
              <div className='relative'>
                <input
                  id='auth-password'
                  className='w-full h-9 px-3 pr-10 border rounded-md'
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type='button'
                  aria-label='...'
                  onClick={togglePasswordVisibility}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700'
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className='space-y-3'>
                <div className='space-y-2'>
                  <label className='text-sm' htmlFor='auth-fullname'>
                    Họ tên
                  </label>
                  <input
                    id='auth-fullname'
                    className='w-full h-9 px-3 border rounded-md'
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className='space-y-2'>
                  <label className='text-sm' htmlFor='auth-phone'>
                    Số điện thoại
                  </label>
                  <input
                    id='auth-phone'
                    className='w-full h-9 px-3 border rounded-md'
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </div>
                <div className='space-y-2'>
                  <label className='text-sm' htmlFor='auth-address'>
                    Địa chỉ
                  </label>
                  <input
                    id='auth-address'
                    className='w-full h-9 px-3 border rounded-md'
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            <button
              type='submit'
              className='w-full h-10 rounded-md bg-gray-900 text-white'
              disabled={loading}
            >
              {loading ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
            </button>
          </form>

          {mode === 'login' && (
            <div className='mt-4 text-center'>
              <Link
                to='/auth/forgot-password'
                className='text-sm text-gray-600 hover:text-gray-900'
              >
                Quên mật khẩu?
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
=======
    <div className='min-h-screen flex items-center justify-center p-6'>
      <div className='w-full max-w-md border rounded-lg p-6 bg-white'>
        <div className='flex justify-between mb-4'>
          <button
            className={`px-3 py-1 rounded ${
              mode === 'login' ? 'bg-gray-900 text-white' : 'border'
            }`}
            onClick={() => setMode('login')}
          >
            Đăng nhập
          </button>
          <button
            className={`px-3 py-1 rounded ${
              mode === 'register' ? 'bg-gray-900 text-white' : 'border'
            }`}
            onClick={() => setMode('register')}
          >
            Đăng ký
          </button>
        </div>

        {error && <div className='mb-3 text-sm text-red-600'>{error}</div>}

        <form onSubmit={onSubmit} className='space-y-3'>
          <div className='space-y-2'>
            <label className='text-sm' htmlFor='auth-email'>
              Email
            </label>
            <input
              id='auth-email'
              className='w-full h-9 px-3 border rounded-md'
              type='email'
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className='space-y-2'>
            <label className='text-sm' htmlFor='auth-password'>
              Mật khẩu
            </label>
            <div className='relative'>
              <input
                id='auth-password'
                className='w-full h-9 px-3 pr-10 border rounded-md'
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type='button'
                onClick={togglePasswordVisibility}
                className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700'
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className='space-y-3'>
              <div className='space-y-2'>
                <label className='text-sm' htmlFor='auth-fullname'>
                  Họ tên
                </label>
                <input
                  id='auth-fullname'
                  className='w-full h-9 px-3 border rounded-md'
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>
              <div className='space-y-2'>
                <label className='text-sm' htmlFor='auth-phone'>
                  Số điện thoại
                </label>
                <input
                  id='auth-phone'
                  className='w-full h-9 px-3 border rounded-md'
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>
              <div className='space-y-2'>
                <label className='text-sm' htmlFor='auth-address'>
                  Địa chỉ
                </label>
                <input
                  id='auth-address'
                  className='w-full h-9 px-3 border rounded-md'
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  required
                />
              </div>
            </div>
          )}

          <button
            type='submit'
            className='w-full h-10 rounded-md bg-gray-900 text-white'
            disabled={loading}
          >
            {loading ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
          </button>
        </form>

        {mode === 'login' && (
          <div className='mt-4 text-center'>
            <Link to='/auth/forgot-password' className='text-sm text-gray-600 hover:text-gray-900'>
              Quên mật khẩu?
            </Link>
          </div>
        )}
      </div>
    </div>
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
  );
}
