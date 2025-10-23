import { createHashRouter } from 'react-router-dom';
import CustomerPage from '~/modules/Customer/CustomerPage';
import ProductsPage from '~/modules/Customer/component/Product/ProductPage';
import CartPage from '~/modules/Customer/component/Cart';
import CheckoutPage from '~/modules/Customer/component/Checkout';
import ProfilePage from '~/modules/Customer/component/Profile';
import AuthPage from '~/modules/Auth/AuthPage';
import RequireAuth from '~/modules/Auth/component/RequireAuth';
import ForgotPasswordPage from '~/modules/Auth/component/ForgotPasswordPage';
import ResetPasswordPage from '~/modules/Auth/component/ResetPasswordPage';

const router = createHashRouter([
  {
    path: '/',
    element: <CustomerPage />,
  },
  { path: '/products', element: <ProductsPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/auth', element: <AuthPage /> },
  { path: '/auth/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/auth/reset-password', element: <ResetPasswordPage /> },
  {
    path: '/profile',
    element: (
      <RequireAuth>
        <ProfilePage />
      </RequireAuth>
    ),
  },
]);

export default router;
