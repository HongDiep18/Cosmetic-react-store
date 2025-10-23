import { Outlet } from 'react-router-dom';
import Sidebar from './component/Sidebar';

export default function AdminLayout() {
  return (
    <div className='flex h-screen bg-background'>
      <Sidebar />
      <div className='flex-1 flex flex-col overflow-hidden'>
        <main className='flex-1 overflow-auto'>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
