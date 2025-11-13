import { createBrowserRouter } from 'react-router-dom';
import CustomerPage from '~/modules/Customer/CustomerPage';
import ProductsPage from '~/modules/Customer/component/Product/ProductPage';
import ProductDetail from '~/modules/Customer/component/Product/ProductDetail';
import CartPage from '~/modules/Customer/component/Cart';
import CheckoutPage from '~/modules/Customer/component/Checkout';
import ProfilePage from '~/modules/Customer/component/Profile';
import AuthPage from '~/modules/Auth/AuthPage';
import AuthForm from '../modules/Auth/views/AuthForm';
import HomeView from '~/modules/Customer/views/HomeView';
import OrderSuccessView from '~/modules/Customer/views/OrderSuccessView';
import OrderDetailView from '~/modules/Customer/views/OrderDetailView';
import RequireAuth from '~/modules/Auth/component/RequireAuth';
import ForgotPasswordPage from '~/modules/Auth/component/ForgotPasswordPage';
import ResetPasswordPage from '~/modules/Auth/component/ResetPasswordPage';
import AdminHome from '~/modules/Admin/AdminPage';
import Dashboard from '~/modules/Admin/view/DashboardView';
import OrdersPage from '~/modules/Admin/view/OrdersView';
import AdminProductsPage from '~/modules/Admin/view/ProductsView';
import ShipmentsPage from '~/modules/Admin/view/ShipmentsView';
import AccountsPage from '~/modules/Admin/view/AccountView';
import ReviewsPage from '~/modules/Admin/view/ReviewsView';
import ReportsPage from '~/modules/Admin/view/ReportsView';
import ShipperPage from '~/modules/Shipper/ShipperPage';
import DeliveryListView from '~/modules/Shipper/views/DeliveryListView';
import DeliveryHistoryView from '~/modules/Shipper/views/DeliveryHistoryView';

const router = createBrowserRouter([
  {
    path: '/',
    element: <CustomerPage />,
    children: [
      { index: true, element: <HomeView /> },
      { path: '/products', element: <ProductsPage /> },
      { path: '/products/:productId', element: <ProductDetail /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/order-success/:orderId', element: <OrderSuccessView /> },
      { path: '/orders/:orderId', element: <OrderDetailView /> },
      {
        path: '/auth',
        element: <AuthPage />,
        children: [{ index: true, element: <AuthForm /> }],
      },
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
    ],
  },

  {
    path: '/admin',
    element: <AdminHome />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'products', element: <AdminProductsPage /> },
      { path: 'shipments', element: <ShipmentsPage /> },
      { path: 'accounts', element: <AccountsPage /> },
      { path: 'reviews', element: <ReviewsPage /> },
      { path: 'reports', element: <ReportsPage /> },
    ],
  },

  {
    path: '/shipper-management',
    element: (
      <RequireAuth>
        <ShipperPage />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DeliveryListView /> },
      { path: 'deliveries', element: <DeliveryListView /> },
      { path: 'history', element: <DeliveryHistoryView /> },
    ],
  },
]);

export default router;
