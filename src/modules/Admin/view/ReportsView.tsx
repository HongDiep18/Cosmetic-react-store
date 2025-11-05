// import { useEffect, useState } from 'react';
// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   CartesianGrid,
// } from 'recharts';
// import Button from '../shared/Button';

// export default function ReportsPage() {
//   const [activeView, setActiveView] = useState<'topProducts' | 'revenue'>('topProducts');

//   // ================== SẢN PHẨM BÁN CHẠY ==================
//   const [topProducts, setTopProducts] = useState<any[]>([]);
//   const [loadingProducts, setLoadingProducts] = useState(false);
//   const [errorProducts, setErrorProducts] = useState('');
//   const [selectedMonth, setSelectedMonth] = useState<string>('');

//   const fetchTopProducts = async (monthFilter?: string, yearFilter?: string) => {
//     try {
//       setLoadingProducts(true);
//       setErrorProducts('');

//       let url = 'http://127.0.0.1:8000/api/orders/best-selling-products';
//       if (monthFilter && yearFilter) {
//         url += `?month=${monthFilter}&year=${yearFilter}`;
//       }

//       const res = await fetch(url);
//       if (!res.ok) throw new Error('Lỗi kết nối đến server');

//       const data = await res.json();
//       setTopProducts(data.best_selling_products || []);
//     } catch (err: any) {
//       console.error('Lỗi khi tải dữ liệu:', err);
//       setErrorProducts('Không thể tải dữ liệu sản phẩm bán chạy.');
//     } finally {
//       setLoadingProducts(false);
//     }
//   };

//   useEffect(() => {
//     fetchTopProducts();
//   }, []);

//   // ================== DOANH THU ==================
//   const [revenueData, setRevenueData] = useState<any[]>([]);
//   const [loadingRevenue, setLoadingRevenue] = useState(false);
//   const [errorRevenue, setErrorRevenue] = useState('');
//   const [yearRevenue, setYearRevenue] = useState(new Date().getFullYear().toString());

//   const fetchMonthlyRevenue = async (yearFilter?: string) => {
//     try {
//       setLoadingRevenue(true);
//       setErrorRevenue('');

//       let url = 'http://127.0.0.1:8000/api/orders/revenue-monthly';
//       if (yearFilter) {
//         url += `?year=${yearFilter}`;
//       }

//       const res = await fetch(url);
//       if (!res.ok) throw new Error('Lỗi khi tải dữ liệu doanh thu');

//       const data = await res.json();

//       const completeData = Array.from({ length: 12 }, (_, i) => {
//         const month = i + 1;
//         const existing = data.monthly_revenue?.find((d: any) => Number(d.month) === month);
//         return {
//           month: month,
//           revenue: existing ? Number(existing.revenue) : 0,
//         };
//       });

//       setRevenueData(completeData);
//     } catch (err: any) {
//       console.error('Lỗi khi tải dữ liệu doanh thu:', err);
//       setErrorRevenue('Không thể tải dữ liệu doanh thu theo tháng.');
//     } finally {
//       setLoadingRevenue(false);
//     }
//   };

//   useEffect(() => {
//     if (activeView === 'revenue') {
//       fetchMonthlyRevenue(yearRevenue);
//     }
//   }, [activeView, yearRevenue]);

//   const formatCurrency = (value: number) =>
//     new Intl.NumberFormat('vi-VN', {
//       style: 'currency',
//       currency: 'VND',
//       maximumFractionDigits: 0,
//     }).format(value);

//   // ================== JSX ==================
//   return (
//     <div className='p-8 space-y-6'>
//       <div>
//         <h1 className='text-3xl font-bold text-foreground'>Báo cáo & Thống kê</h1>
//         <p className='text-foreground-muted mt-2'>Phân tích hiệu quả kinh doanh</p>
//       </div>

//       <div className='flex gap-4 mt-6'>
//         <Button
//           variant={activeView === 'topProducts' ? 'primary' : 'secondary'}
//           onClick={() => setActiveView('topProducts')}
//         >
//           Sản phẩm bán chạy
//         </Button>
//         <Button
//           variant={activeView === 'revenue' ? 'primary' : 'secondary'}
//           onClick={() => setActiveView('revenue')}
//         >
//           Thống kê doanh thu
//         </Button>
//       </div>

//       {/* ================== VIEW: SẢN PHẨM BÁN CHẠY ================== */}
//       {activeView === 'topProducts' && (
//         <div className='mt-6'>
//           <h2 className='text-2xl font-semibold text-foreground mb-2'>Sản phẩm bán chạy nhất</h2>

//           {/* Bộ lọc tháng/năm */}
//           <div className='flex items-center gap-4 mt-4'>
//             <div>
//               <label htmlFor='filter-month' className='block text-sm font-medium text-gray-700'>
//                 Chọn tháng/năm
//               </label>

//               <input
//                 type='month'
//                 id='filter-month'
//                 value={
//                   selectedMonth
//                     ? `${selectedMonth.split('/')[1]}-${selectedMonth.split('/')[0]}`
//                     : ''
//                 }
//                 onChange={(e) => {
//                   const [year, month] = e.target.value.split('-');
//                   const formatted = `${month}/${year}`;
//                   setSelectedMonth(formatted);
//                   fetchTopProducts(month, year);
//                 }}
//                 className='border border-gray-300 rounded px-3 py-1 w-44 cursor-pointer'
//               />

//               <p className='text-xs text-gray-500 mt-1'>
//                 Chọn tháng và năm để xem sản phẩm bán chạy (định dạng: mm/yyyy)
//               </p>
//             </div>

//             {selectedMonth && (
//               <Button
//                 onClick={() => {
//                   setSelectedMonth('');
//                   fetchTopProducts();
//                 }}
//                 className='mt-5 text-sm'
//               >
//                 Xóa bộ lọc
//               </Button>
//             )}
//           </div>

//           {/* Bảng dữ liệu */}
//           <div className='overflow-x-auto mt-4'>
//             {loadingProducts ? (
//               <p>Đang tải dữ liệu...</p>
//             ) : errorProducts ? (
//               <p className='text-red-500'>{errorProducts}</p>
//             ) : topProducts.length === 0 ? (
//               <p>Không có dữ liệu sản phẩm bán chạy.</p>
//             ) : (
//               <table className='w-full border border-border rounded-lg bg-surface-light text-left'>
//                 <thead className='bg-surface border-b border-border'>
//                   <tr>
//                     <th className='px-4 py-2'>STT</th>
//                     <th className='px-4 py-2'>Tên sản phẩm</th>
//                     <th className='px-4 py-2'>Số lượng bán</th>
//                     <th className='px-4 py-2'>Tổng doanh thu</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {topProducts.map((item, index) => (
//                     <tr key={index}>
//                       <td className='px-4 py-2'>{index + 1}</td>
//                       <td className='px-4 py-2'>{item.product_name}</td>
//                       <td className='px-4 py-2'>{item.total_quantity}</td>
//                       <td className='px-4 py-2'>{formatCurrency(item.total_revenue)}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             )}
//           </div>
//         </div>
//       )}

//       {/* ================== VIEW: DOANH THU ================== */}
//       {activeView === 'revenue' && (
//         <div className='mt-6'>
//           <h2 className='text-2xl font-semibold text-foreground mb-2'>
//             Thống kê doanh thu theo năm
//           </h2>

//           {/* Bộ lọc năm */}
//           <div className='flex items-center gap-4 mt-4'>
//             <div>
//               <label htmlFor='filter-year' className='block text-sm font-medium text-gray-700'>
//                 Chọn năm
//               </label>
//               <input
//                 type='number'
//                 min='2000'
//                 max='2100'
//                 value={yearRevenue}
//                 onChange={(e) => setYearRevenue(e.target.value)}
//                 className='border border-gray-300 rounded px-3 py-1 w-32'
//               />
//             </div>
//           </div>

//           {loadingRevenue ? (
//             <p className='mt-4'>Đang tải dữ liệu...</p>
//           ) : errorRevenue ? (
//             <p className='text-red-500 mt-4'>{errorRevenue}</p>
//           ) : revenueData.length === 0 ? (
//             <p className='mt-4'>Không có dữ liệu doanh thu.</p>
//           ) : (
//             <div className='w-full h-64 mt-4 bg-transparent'>
//               <ResponsiveContainer width='100%' height='100%'>
//                 <LineChart
//                   data={revenueData.map((item) => ({ ...item, revenue: Number(item.revenue) }))}
//                   margin={{ top: 20, right: 30, left: 80, bottom: 0 }}
//                 >
//                   <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
//                   <XAxis dataKey='month' tickFormatter={(m) => `T${m}`} />
//                   <YAxis
//                     width={120}
//                     type='number'
//                     domain={['auto', 'auto']}
//                     tickFormatter={(value) =>
//                       new Intl.NumberFormat('vi-VN', {
//                         style: 'currency',
//                         currency: 'VND',
//                         maximumFractionDigits: 0,
//                       }).format(value)
//                     }
//                   />
//                   <Tooltip
//                     formatter={(value: number) =>
//                       new Intl.NumberFormat('vi-VN', {
//                         style: 'currency',
//                         currency: 'VND',
//                         maximumFractionDigits: 0,
//                       }).format(value)
//                     }
//                     labelFormatter={(label) => `Tháng ${label}`}
//                   />
//                   <Line
//                     type='monotone'
//                     dataKey='revenue'
//                     stroke='#4f46e5'
//                     strokeWidth={3}
//                     dot={{ r: 4 }}
//                   />
//                 </LineChart>
//               </ResponsiveContainer>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Button from '../shared/Button';

export default function ReportsPage() {
  const [activeView, setActiveView] = useState<'topProducts' | 'revenue'>('topProducts');

  // ================== SẢN PHẨM BÁN CHẠY ==================
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [errorProducts, setErrorProducts] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  const fetchTopProducts = async (monthFilter?: string, yearFilter?: string) => {
    try {
      setLoadingProducts(true);
      setErrorProducts('');

      let url = 'http://127.0.0.1:8000/api/orders/best-selling-products';
      if (monthFilter && yearFilter) {
        url += `?month=${monthFilter}&year=${yearFilter}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error('Lỗi kết nối đến server');

      const data = await res.json();
      setTopProducts(data.best_selling_products || []);
    } catch (err: any) {
      console.error('Lỗi khi tải dữ liệu:', err);
      setErrorProducts('Không thể tải dữ liệu sản phẩm bán chạy.');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchTopProducts();
  }, []);

  // ================== DOANH THU ==================
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [loadingRevenue, setLoadingRevenue] = useState(false);
  const [errorRevenue, setErrorRevenue] = useState('');
  const [yearRevenue, setYearRevenue] = useState(new Date().getFullYear().toString());

  const fetchMonthlyRevenue = async (yearFilter?: string) => {
    try {
      setLoadingRevenue(true);
      setErrorRevenue('');

      let url = 'http://127.0.0.1:8000/api/orders/revenue-monthly';
      if (yearFilter) {
        url += `?year=${yearFilter}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error('Lỗi khi tải dữ liệu doanh thu');

      const data = await res.json();

      const completeData = Array.from({ length: 12 }, (_, i) => {
        const month = i + 1;
        const existing = data.monthly_revenue?.find((d: any) => Number(d.month) === month);
        return {
          month: month,
          revenue: existing ? Number(existing.revenue) : 0,
        };
      });

      setRevenueData(completeData);
    } catch (err: any) {
      console.error('Lỗi khi tải dữ liệu doanh thu:', err);
      setErrorRevenue('Không thể tải dữ liệu doanh thu theo tháng.');
    } finally {
      setLoadingRevenue(false);
    }
  };

  useEffect(() => {
    if (activeView === 'revenue') {
      fetchMonthlyRevenue(yearRevenue);
    }
  }, [activeView, yearRevenue]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(value);

  // ================== JSX ==================
  return (
    <div className='p-8 space-y-6'>
      <div>
        <h1 className='text-3xl font-bold text-foreground'>Báo cáo & Thống kê</h1>
        <p className='text-foreground-muted mt-2'>Phân tích hiệu quả kinh doanh</p>
      </div>

      <div className='flex gap-4 mt-6'>
        <Button
          variant={activeView === 'topProducts' ? 'primary' : 'secondary'}
          onClick={() => setActiveView('topProducts')}
        >
          Sản phẩm bán chạy
        </Button>
        <Button
          variant={activeView === 'revenue' ? 'primary' : 'secondary'}
          onClick={() => setActiveView('revenue')}
        >
          Thống kê doanh thu
        </Button>
      </div>

      {/* ================== VIEW: SẢN PHẨM BÁN CHẠY ================== */}
      {activeView === 'topProducts' && (
        <div className='mt-6'>
          <h2 className='text-2xl font-semibold text-foreground mb-2'>Sản phẩm bán chạy nhất</h2>

          {/* Bộ lọc tháng/năm */}
          <div className='flex items-center gap-4 mt-4'>
            <div>
              <label htmlFor='filter-month' className='block text-sm font-medium text-gray-700'>
                Chọn tháng/năm
              </label>

              <input
                type='month'
                id='filter-month'
                value={
                  selectedMonth
                    ? `${selectedMonth.split('/')[1]}-${selectedMonth.split('/')[0]}`
                    : ''
                }
                onChange={(e) => {
                  const [year, month] = e.target.value.split('-');
                  const formatted = `${month}/${year}`;
                  setSelectedMonth(formatted);
                  fetchTopProducts(month, year);
                }}
                className='border border-gray-300 rounded px-3 py-1 w-44 cursor-pointer'
              />

              <p className='text-xs text-gray-500 mt-1'>
                Chọn tháng và năm để xem sản phẩm bán chạy (định dạng: mm/yyyy)
              </p>
            </div>

            {selectedMonth && (
              <Button
                onClick={() => {
                  setSelectedMonth('');
                  fetchTopProducts();
                }}
                className='mt-5 text-sm'
              >
                Xóa bộ lọc
              </Button>
            )}
          </div>

          {/* Bảng dữ liệu */}
          <div className='overflow-x-auto mt-4'>
            {loadingProducts ? (
              <p>Đang tải dữ liệu...</p>
            ) : errorProducts ? (
              <p className='text-red-500'>{errorProducts}</p>
            ) : topProducts.length === 0 ? (
              <p>Không có dữ liệu sản phẩm bán chạy.</p>
            ) : (
              <table className='w-full border border-border rounded-lg bg-surface-light text-left'>
                <thead className='bg-surface border-b border-border'>
                  <tr>
                    <th className='px-4 py-2'>STT</th>
                    <th className='px-4 py-2'>Tên sản phẩm</th>
                    <th className='px-4 py-2'>Số lượng bán</th>
                    <th className='px-4 py-2'>Tổng doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((item, index) => (
                    <tr key={index}>
                      <td className='px-4 py-2'>{index + 1}</td>
                      <td className='px-4 py-2'>{item.product_name}</td>
                      <td className='px-4 py-2'>{item.total_quantity}</td>
                      <td className='px-4 py-2'>{formatCurrency(item.total_revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ================== VIEW: DOANH THU ================== */}
      {activeView === 'revenue' && (
        <div className='mt-6'>
          <h2 className='text-2xl font-semibold text-foreground mb-2'>
            Thống kê doanh thu theo năm
          </h2>

          {/* Bộ lọc năm */}
          <div className='flex items-center gap-4 mt-4'>
            <div>
              <label htmlFor='filter-year' className='block text-sm font-medium text-gray-700'>
                Chọn năm
              </label>
              <input
                type='number'
                min='2000'
                max='2100'
                value={yearRevenue}
                onChange={(e) => setYearRevenue(e.target.value)}
                className='border border-gray-300 rounded px-3 py-1 w-32'
              />
            </div>
          </div>

          {loadingRevenue ? (
            <p className='mt-4'>Đang tải dữ liệu...</p>
          ) : errorRevenue ? (
            <p className='text-red-500 mt-4'>{errorRevenue}</p>
          ) : revenueData.length === 0 ? (
            <p className='mt-4'>Không có dữ liệu doanh thu.</p>
          ) : (
            <div className='w-full h-64 mt-4 bg-transparent'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart
                  data={revenueData.map((item) => ({
                    ...item,
                    revenue: Number(item.revenue),
                  }))}
                  margin={{ top: 20, right: 30, left: 80, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
                  <XAxis dataKey='month' tickFormatter={(m) => `T${m}`} />
                  <YAxis
                    width={120}
                    type='number'
                    domain={['auto', 'auto']}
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
                      new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND',
                        maximumFractionDigits: 0,
                      }).format(value)
                    }
                    labelFormatter={(label) => `Tháng ${label}`}
                  />
                  <Bar
                    dataKey='revenue'
                    fill='#4f46e5'
                    radius={[6, 6, 0, 0]}
                    barSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
