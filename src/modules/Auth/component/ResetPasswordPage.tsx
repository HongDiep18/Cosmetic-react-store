import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiResetPassword } from '../api/auth.api';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get('token');
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    } else {
      setError('Token không hợp lệ hoặc đã hết hạn');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await apiResetPassword(token, password);
      setMessage(result.message);

      // Chuyển hướng tới trang đăng nhập sau 2 giây
      setTimeout(() => {
        navigate('/auth');
      }, 2000);
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Có lỗi xảy ra khi đặt lại mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center p-6'>
      <div className='w-full max-w-md border rounded-lg p-6 bg-white'>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold text-center mb-2'>Đặt lại mật khẩu</h1>
          <p className='text-gray-600 text-center text-sm'>Nhập mật khẩu mới của bạn</p>
        </div>

        {message && (
          <div className='mb-4 p-3 border border-green-600 bg-green-50 text-green-700 text-sm rounded'>
            {message}
            <p className='mt-2 text-xs'>Bạn sẽ được chuyển về trang đăng nhập...</p>
          </div>
        )}

        {error && (
          <div className='mb-4 p-3 border border-red-600 bg-red-50 text-red-700 text-sm rounded'>
            {error}
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div className='space-y-2'>
              <label htmlFor='reset-password' className='text-sm'>
                Mật khẩu mới
              </label>
              <input
                id='reset-password'
                type='password'
                className='w-full h-9 px-3 border rounded-md'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Nhập mật khẩu mới'
                required
                minLength={6}
              />
            </div>

            <div className='space-y-2'>
              <label htmlFor='confirm-password' className='text-sm'>
                Xác nhận mật khẩu mới
              </label>
              <input
                id='confirm-password'
                type='password'
                className='w-full h-9 px-3 border rounded-md'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder='Nhập lại mật khẩu mới'
                required
                minLength={6}
              />
            </div>

            <button
              type='submit'
              className='w-full h-10 rounded-md bg-gray-900 text-white'
              disabled={loading || !token}
            >
              {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
            </button>
          </form>
        )}

        <div className='mt-6 text-center'>
          <Link to='/auth' className='text-sm text-gray-600 hover:text-gray-900'>
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
