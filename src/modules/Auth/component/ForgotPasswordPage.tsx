import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiForgotPassword } from '../api/auth.api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await apiForgotPassword(email);
      setMessage(result.message);
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Có lỗi xảy ra khi gửi yêu cầu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen flex items-center justify-center p-6'>
      <div className='w-full max-w-md border rounded-lg p-6 bg-white'>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold text-center mb-2'>Quên mật khẩu</h1>
          <p className='text-gray-600 text-center text-sm'>
            Nhập email của bạn để nhận liên kết đặt lại mật khẩu
          </p>
        </div>

        {message && (
          <div className='mb-4 p-3 border border-green-600 bg-green-50 text-green-700 text-sm rounded'>
            {message}
          </div>
        )}

        {error && (
          <div className='mb-4 p-3 border border-red-600 bg-red-50 text-red-700 text-sm rounded'>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='space-y-2'>
            <label htmlFor='forgot-email' className='text-sm'>
              Email
            </label>
            <input
              id='forgot-email'
              type='email'
              className='w-full h-9 px-3 border rounded-md'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='Nhập email của bạn'
              required
            />
          </div>

          <button
            type='submit'
            className='w-full h-10 rounded-md bg-gray-900 text-white'
            disabled={loading}
          >
            {loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
          </button>
        </form>

        <div className='mt-6 text-center'>
          <Link to='/auth' className='text-sm text-gray-600 hover:text-gray-900'>
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
