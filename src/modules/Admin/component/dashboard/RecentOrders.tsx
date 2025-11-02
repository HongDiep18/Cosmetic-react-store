// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   CartesianGrid,
// } from 'recharts';
// import { useState, useEffect } from 'react';

// interface RevenueItem {
//   month: string; // ví dụ: "2025-01"
//   revenue: number;
// }

// export default function MonthlyRevenueChart() {
//   const [data, setData] = useState<RevenueItem[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchMonthlyRevenue = async () => {
//       try {
//         const response = await fetch('http://127.0.0.1:8000/api/orders/revenue-monthly');
//         const result = await response.json();
//         // result.monthly_revenue là list {year, month, revenue}
//         const formatted = result.monthly_revenue.map((item: any) => ({
//           month: `${item.year}-${String(item.month).padStart(2, '0')}`, // format YYYY-MM
//           revenue: item.revenue,
//         }));
//         setData(formatted);
//       } catch (error) {
//         console.error('Lỗi khi lấy doanh thu theo tháng:', error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchMonthlyRevenue();
//   }, []);

//   if (loading) return <p>Đang tải doanh thu theo tháng...</p>;

//   return (
//     <div className='bg-surface border border-border rounded-lg p-6'>
//       <h3 className='text-lg font-bold text-foreground mb-6'>Doanh thu theo tháng</h3>
//       <div className='w-full h-64'>
//         <ResponsiveContainer width='100%' height='100%'>
//           <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
//             <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
//             <XAxis dataKey='month' />
//             <YAxis />
//             <Tooltip
//               formatter={(value: number) =>
//                 new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
//               }
//             />
//             <Line type='monotone' dataKey='revenue' stroke='#4f46e5' strokeWidth={3} />
//           </LineChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// }

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useState, useEffect } from 'react';

interface RevenueItem {
  month: string; // ví dụ: "2025-01"
  revenue: number;
}

export default function MonthlyRevenueChart() {
  const [data, setData] = useState<RevenueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMonthlyRevenue = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/orders/revenue-monthly');
        const result = await response.json();
        // result.monthly_revenue là list {year, month, revenue}
        const formatted = result.monthly_revenue.map((item: any) => ({
          month: `${item.year}-${String(item.month).padStart(2, '0')}`, // format YYYY-MM
          revenue: item.revenue,
        }));
        setData(formatted);
      } catch (error) {
        console.error('Lỗi khi lấy doanh thu theo tháng:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthlyRevenue();
  }, []);

  if (loading) return <p>Đang tải doanh thu theo tháng...</p>;

  return (
    <div className='bg-surface border border-border rounded-lg p-6'>
      <h3 className='text-lg font-bold text-foreground mb-6'>Doanh thu theo tháng</h3>
      <div className='w-full h-64'>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart
            data={data}
            margin={{ top: 20, right: 30, left: 60, bottom: 0 }} // tăng left margin để trục Y không bị cắt
          >
            <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
            <XAxis dataKey='month' />
            <YAxis
              width={100} // tăng width cột Y
              tickFormatter={(value) =>
                new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND',
                  maximumFractionDigits: 0,
                }).format(value)
              }
            />
            <Tooltip
              formatter={(value: number) =>
                new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
              }
            />
            <Line type='monotone' dataKey='revenue' stroke='#4f46e5' strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
