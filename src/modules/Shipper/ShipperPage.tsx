import { Outlet } from 'react-router-dom';
import { ShipperHeader } from './components/Layout/Header';
import { ShipperFooter } from './components/Layout/Footer';

export default function ShipperPage() {
  return (
    <div className='min-h-screen flex flex-col'>
      <header className='sticky top-0 z-10 border-b bg-white/80 backdrop-blur'>
        <ShipperHeader />
      </header>

      <main className='flex-1'>
        <Outlet />
      </main>

      <footer className='border-t'>
        <ShipperFooter />
      </footer>
    </div>
  );
}
