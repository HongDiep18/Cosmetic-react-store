import { useEffect, useState } from 'react';
import StatCard from '../component/dashboard/StatCard';
import RevenueChart from '../component/dashboard/RevenueChart';
import OrderStatusChart from '../component/dashboard/OrderStatusChart';
import RecentOrders from '../component/dashboard/RecentOrders';

export default function Dashboard() {
  const [todayRevenue, setTodayRevenue] = useState('₫0');
  const [loadingRevenue, setLoadingRevenue] = useState(true);

  const [newOrders, setNewOrders] = useState('0');
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    const fetchTodayRevenue = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/v1/orders/revenue-today');
        const data = await response.json();
        const formatted = new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND',
        }).format(data.total_revenue);
        setTodayRevenue(formatted);
      } catch (error) {
        console.error('Lỗi khi lấy doanh thu hôm nay:', error);
        setTodayRevenue('₫0');
      } finally {
        setLoadingRevenue(false);
      }
    };

    const fetchNewOrders = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/v1/orders/new-orders-today');
        const data = await response.json();
        setNewOrders(data.new_orders_today);
      } catch (error) {
        console.error('Lỗi khi lấy số đơn hàng mới hôm nay:', error);
        setNewOrders('0');
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchTodayRevenue();
    fetchNewOrders();
  }, []);

  return (
    <div className='p-8 space-y-8'>
      {/* Stats Grid */}
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
        <StatCard
          title='Doanh thu hôm nay'
          value={loadingRevenue ? 'Đang tải...' : todayRevenue}
          change=''
          icon=''
        />
        <StatCard
          title='Đơn hàng mới'
          value={loadingOrders ? 'Đang tải...' : newOrders}
          change=''
          icon=''
        />
      </div>

      {/* Charts */}
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2'>
          <RevenueChart />
        </div>
        <div>
          <OrderStatusChart />
        </div>
      </div>

      {/* Recent Orders */}
      <RecentOrders />
    </div>
  );
}
