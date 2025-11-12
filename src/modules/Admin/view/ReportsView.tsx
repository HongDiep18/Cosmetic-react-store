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

  // ================== HÀM EXPORT CSV ==================
  const exportCSV = (data: any[], headers: string[], filename: string) => {
    if (!data || data.length === 0) return;

    const csvRows = [];
    csvRows.push(headers.join(',')); // header row

    data.forEach((row, index) => {
      const values = headers.map((h) => {
        let value;
        switch (h) {
          case 'STT':
            value = index + 1;
            break;
          case 'Tên sản phẩm':
            value = row.product_name ?? '';
            break;
          case 'Số lượng':
            value = row.total_quantity ?? 0;
            break;
          case 'Tổng doanh thu':
            value = row.total_revenue ? formatCurrency(row.total_revenue) : 0;
            break;
          case 'Tháng':
            value = row.month ?? '';
            break;
          case 'Doanh thu':
            value = row.revenue ? formatCurrency(row.revenue) : 0;
            break;
          default:
            value = row[h] ?? '';
        }
        return `"${value}"`;
      });
      csvRows.push(values.join(','));
    });

    const csvContent = '\uFEFF' + csvRows.join('\n'); // BOM UTF-8
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', filename);
    link.click();
    URL.revokeObjectURL(url);
  };

  // ================== JSX ==================
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Báo cáo & Thống kê</h1>
        <p className="text-foreground-muted mt-2">Phân tích hiệu quả kinh doanh</p>
      </div>

      {/* Buttons chọn view */}
      <div className="flex gap-4 mt-6">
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
        <div className="mt-6">
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Sản phẩm bán chạy nhất
          </h2>

          {/* Bộ lọc tháng/năm và nút export */}
          <div className="flex items-end justify-between gap-4 mt-4">
            <div>
              <label htmlFor="filter-month" className="block text-sm font-medium text-gray-700">
                Chọn tháng/năm
              </label>

              <div className="relative w-44 mt-1">
                <input
                  type="month"
                  id="filter-month"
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
                  className="border border-gray-300 rounded px-3 py-1 w-full pr-8 cursor-pointer"
                />
                {selectedMonth && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMonth('');
                      fetchTopProducts();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>

              <p className="text-xs text-gray-500 mt-1">
                Chọn tháng và năm để xem sản phẩm bán chạy (định dạng: mm/yyyy)
              </p>
            </div>

            {/* Nút export CSV xanh */}
            <button
              onClick={() =>
                exportCSV(
                  topProducts,
                  ['STT', 'Tên sản phẩm', 'Số lượng', 'Tổng doanh thu'],
                  'SanPhamBanChay.csv'
                )
              }
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
            >
              Export CSV
            </button>
          </div>

          {/* Bảng dữ liệu */}
          <div className="overflow-x-auto mt-4">
            {loadingProducts ? (
              <p>Đang tải dữ liệu...</p>
            ) : errorProducts ? (
              <p className="text-red-500">{errorProducts}</p>
            ) : topProducts.length === 0 ? (
              <p>Không có dữ liệu sản phẩm bán chạy.</p>
            ) : (
              <table className="w-full border border-border rounded-lg bg-surface-light text-left">
                <thead className="bg-surface border-b border-border">
                  <tr>
                    <th className="px-4 py-2">STT</th>
                    <th className="px-4 py-2">Tên sản phẩm</th>
                    <th className="px-4 py-2">Số lượng</th>
                    <th className="px-4 py-2">Tổng doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2">{index + 1}</td>
                      <td className="px-4 py-2">{item.product_name}</td>
                      <td className="px-4 py-2">{item.total_quantity}</td>
                      <td className="px-4 py-2">{formatCurrency(item.total_revenue)}</td>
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
        <div className="mt-6">
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Thống kê doanh thu theo năm
          </h2>

          {/* Bộ lọc năm và nút export */}
          <div className="flex items-end justify-between gap-4 mt-4">
            <div>
              <label htmlFor="filter-year" className="block text-sm font-medium text-gray-700">
                Chọn năm
              </label>
              <input
                type="number"
                min="2000"
                max="2100"
                value={yearRevenue}
                onChange={(e) => setYearRevenue(e.target.value)}
                className="border border-gray-300 rounded px-3 py-1 w-32"
              />
            </div>

            {/* Nút export CSV xanh */}
            <button
              onClick={() =>
                exportCSV(revenueData, ['Tháng', 'Doanh thu'], `DoanhThu_${yearRevenue}.csv`)
              }
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
            >
              Export CSV
            </button>
          </div>

          {loadingRevenue ? (
            <p className="mt-4">Đang tải dữ liệu...</p>
          ) : errorRevenue ? (
            <p className="text-red-500 mt-4">{errorRevenue}</p>
          ) : revenueData.length === 0 ? (
            <p className="mt-4">Không có dữ liệu doanh thu.</p>
          ) : (
            <div className="w-full h-64 mt-4 bg-transparent">
              <ResponsiveContainer width="100%" height={500}>
                <BarChart
                  data={revenueData.map((item) => ({
                    ...item,
                    revenue: Number(item.revenue),
                  }))}
                  margin={{ top: 20, right: 30, left: 80, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="month" tickFormatter={(m) => `Tháng ${m}`} />
                  <YAxis
                    width={120}
                    type="number"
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
                  <Bar dataKey="revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={90} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
