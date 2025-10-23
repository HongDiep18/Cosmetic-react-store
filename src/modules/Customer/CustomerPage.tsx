import { Outlet } from 'react-router-dom';
import { Header } from '~/components/Layout/Header';
import { Footer } from '~/components/Layout/Footer';

function CustomerLayout() {
  return (
    <div className='min-h-screen flex flex-col'>
      <header className='sticky top-0 z-10 border-b bg-white/80 backdrop-blur'>
        <Header />
      </header>

      <main className='flex-1'>
        <Outlet />
      </main>

      <footer className='border-t'>
        <Footer />
      </footer>
    </div>
  );
}

export default CustomerLayout;
