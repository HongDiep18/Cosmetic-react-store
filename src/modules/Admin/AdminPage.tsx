// src/modules/Admin/layouts/AdminLayout.tsx
import { Outlet } from 'react-router-dom';
import Sidebar from './component/Sidebar';
import { AccountsProvider } from '../Admin/hooks/useAdminAccounts'; // ✅ thêm dòng này

export default function AdminLayout() {
  return (
    <div className='flex h-screen bg-background'>
      <Sidebar />
      <div className='flex-1 flex flex-col overflow-hidden'>
        <main className='flex-1 overflow-auto'>
          {/* ✅ Bọc Outlet trong AccountsProvider */}
          <AccountsProvider>
            <Outlet />
          </AccountsProvider>
        </main>
      </div>
    </div>
  );
}
