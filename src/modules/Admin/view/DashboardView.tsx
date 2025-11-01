import StatCard from '../component/dashboard/StatCard';
import RevenueChart from '../component/dashboard/RevenueChart';
import OrderStatusChart from '../component/dashboard/OrderStatusChart';
import RecentOrders from '../component/dashboard/RecentOrders';

export default function Dashboard() {
  return (
    <div className='p-8 space-y-8'>
      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        <StatCard title='Doanh thu hôm nay' value='₫12,500,000' change='+12.5%' icon='' />
        <StatCard title='Đơn hàng mới' value='24' change='+8 từ hôm qua' icon='' />
        <StatCard title='Khách hàng mới' value='15' change='+5 từ hôm qua' icon='' />
        <StatCard title='Sản phẩm sắp hết' value='8' change='Cần nhập thêm' icon='' />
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
